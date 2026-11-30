import type { SupabaseClient } from "@supabase/supabase-js";
import { escapeHtml, sendEmail, siteUrl, type Email } from "@/lib/email";
import {
  addDays,
  daysBetween,
  DEFAULT_SETTINGS,
  todayInCentral,
  WARRANTY_DAY_CHOICES,
} from "@/lib/notification-types";

// SERVER ONLY. Finds warranties that are about to end and emails their owners, one email per
// person listing every warranty that's due. Called once a day by
// src/app/api/cron/warranty-reminders, and on demand by "Send me a test email".

type WarrantyRow = {
  id: string;
  owner: string;
  product_or_service: string;
  provider: string;
  phone: string;
  expires_on: string;
};

type SettingsRow = {
  user_id: string;
  warranty_emails: boolean;
  warranty_days: number;
  unsubscribe_token: string;
};

export type DueWarranty = {
  id: string;
  item: string;
  provider: string;
  phone: string;
  expiresOn: string;
  daysLeft: number;
};

export type RunSummary = { today: string; due: number; emailed: number; failed: number; skipped: number };

const LONGEST_NOTICE = Math.max(...WARRANTY_DAY_CHOICES);

// Warranties ending between today and `days` from now. A warranty with no length (0 years,
// 0 months) has no real end date, so it's left out.
async function warrantiesEndingSoon(admin: SupabaseClient, today: string, days: number, owner?: string) {
  let query = admin
    .from("warranties")
    .select("id, owner, product_or_service, provider, phone, expires_on")
    .gte("expires_on", today)
    .lte("expires_on", addDays(today, days))
    .or("length_years.gt.0,length_months.gt.0")
    .order("expires_on");
  if (owner) query = query.eq("owner", owner);
  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []) as WarrantyRow[];
}

// Each person's settings, creating the default row (and its unsubscribe token) if they have none.
async function settingsFor(admin: SupabaseClient, userIds: string[]) {
  const settings = new Map<string, SettingsRow>();
  if (userIds.length === 0) return settings;
  const { error: insertError } = await admin
    .from("notification_settings")
    .upsert(
      userIds.map((user_id) => ({ user_id })),
      { onConflict: "user_id", ignoreDuplicates: true }
    );
  if (insertError) throw insertError;
  const { data, error } = await admin
    .from("notification_settings")
    .select("user_id, warranty_emails, warranty_days, unsubscribe_token")
    .in("user_id", userIds);
  if (error) throw error;
  (data as SettingsRow[]).forEach((row) => settings.set(row.user_id, row));
  return settings;
}

async function contactsFor(admin: SupabaseClient, userIds: string[]) {
  const [{ data: profiles, error: profileError }, { data: details, error: detailsError }] =
    await Promise.all([
      admin.from("profiles").select("id, email").in("id", userIds),
      admin.from("account_details").select("user_id, first_name").in("user_id", userIds),
    ]);
  if (profileError) throw profileError;
  if (detailsError) throw detailsError;
  const contacts = new Map<string, { email: string; firstName: string }>();
  (profiles ?? []).forEach((p) => contacts.set(p.id, { email: p.email ?? "", firstName: "" }));
  (details ?? []).forEach((d) => {
    const c = contacts.get(d.user_id);
    if (c) c.firstName = d.first_name ?? "";
  });
  return contacts;
}

function toDue(row: WarrantyRow, today: string): DueWarranty {
  return {
    id: row.id,
    item: row.product_or_service,
    provider: row.provider,
    phone: row.phone,
    expiresOn: row.expires_on,
    daysLeft: daysBetween(today, row.expires_on),
  };
}

function formatDay(date: string) {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

function whenText(daysLeft: number) {
  if (daysLeft <= 0) return "ends today";
  if (daysLeft === 1) return "ends tomorrow";
  return `ends in ${daysLeft} days`;
}

export function buildReminderEmail(options: {
  to: string;
  firstName: string;
  warranties: DueWarranty[];
  unsubscribeToken: string | null;
  test?: boolean;
}): Email {
  const { to, firstName, warranties, unsubscribeToken, test } = options;
  const base = siteUrl();
  const unsubscribeUrl = unsubscribeToken ? `${base}/unsubscribe?token=${unsubscribeToken}` : undefined;
  const oneClickUrl = unsubscribeToken
    ? `${base}/api/notifications/unsubscribe?token=${unsubscribeToken}`
    : undefined;
  const first = warranties[0];
  const subject =
    (test ? "[Test] " : "") +
    (warranties.length === 1
      ? `Your ${first.item} warranty ${whenText(first.daysLeft)}`
      : `${warranties.length} of your warranties end soon`);
  const hello = firstName ? `Hi ${firstName},` : "Hi,";
  const intro = test
    ? "This is a test of your homi warranty reminders. Here's what's ending within your reminder window:"
    : warranties.length === 1
      ? "A warranty you saved in homi is about to end:"
      : "Some warranties you saved in homi are about to end:";

  const textLines = warranties.map(
    (w) =>
      `- ${w.item}: ${whenText(w.daysLeft)} (${formatDay(w.expiresOn)})` +
      (w.provider ? `. Provider: ${w.provider}${w.phone ? `, ${w.phone}` : ""}` : "")
  );
  const text = [
    hello,
    "",
    intro,
    ...textLines,
    "",
    "If something's wrong, now is the time to file a claim while it's still covered.",
    `See your warranties: ${base}/warranty-vault`,
    "",
    unsubscribeUrl ? `Stop these emails: ${unsubscribeUrl}` : "",
    `Change when you're reminded: ${base}/account#notifications`,
  ].join("\n");

  const rows = warranties
    .map(
      (w) => `
        <tr>
          <td style="padding:14px 0;border-top:1px solid #403027;">
            <div style="font-size:16px;color:#F0E5D5;">${escapeHtml(w.item)}</div>
            <div style="font-size:14px;color:#D6BFA5;margin-top:2px;">${whenText(w.daysLeft)} &middot; ${formatDay(w.expiresOn)}</div>
            ${
              w.provider
                ? `<div style="font-size:13px;color:#A99683;margin-top:2px;">${escapeHtml(w.provider)}${
                    w.phone ? ` &middot; ${escapeHtml(w.phone)}` : ""
                  }</div>`
                : ""
            }
          </td>
        </tr>`
    )
    .join("");

  const html = `<!doctype html>
<html><body style="margin:0;padding:0;background:#28190E;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#28190E;padding:32px 16px;">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#30251F;border:1px solid #403027;border-radius:16px;padding:28px;font-family:Helvetica,Arial,sans-serif;">
        <tr><td style="font-family:Georgia,serif;font-size:32px;color:#F0E5D5;padding-bottom:16px;">homi</td></tr>
        <tr><td style="font-size:16px;color:#F0E5D5;padding-bottom:8px;">${escapeHtml(hello)}</td></tr>
        <tr><td style="font-size:15px;color:#A99683;padding-bottom:8px;">${escapeHtml(intro)}</td></tr>
        <tr><td><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows}</table></td></tr>
        <tr><td style="font-size:14px;color:#A99683;padding:12px 0 20px;">If something's wrong, now is the time to file a claim while it's still covered.</td></tr>
        <tr><td>
          <a href="${base}/warranty-vault" style="display:inline-block;background:#D6BFA5;color:#28190E;text-decoration:none;font-size:15px;padding:10px 20px;border-radius:999px;">See your warranties</a>
        </td></tr>
        <tr><td style="font-size:12px;color:#A99683;padding-top:24px;">
          ${unsubscribeUrl ? `<a href="${unsubscribeUrl}" style="color:#A99683;">Stop these emails</a> &middot; ` : ""}
          <a href="${base}/account#notifications" style="color:#A99683;">Change when you're reminded</a>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;

  return { to, subject, html, text, unsubscribeUrl: oneClickUrl };
}

// The daily job: email everyone with a warranty inside their reminder window that they
// haven't been reminded about yet.
export async function runWarrantyReminders(admin: SupabaseClient): Promise<RunSummary> {
  const today = todayInCentral();
  const rows = await warrantiesEndingSoon(admin, today, LONGEST_NOTICE);
  const summary: RunSummary = { today, due: 0, emailed: 0, failed: 0, skipped: 0 };
  if (rows.length === 0) return summary;

  const owners = [...new Set(rows.map((r) => r.owner))];
  const [settings, contacts, sentRows] = await Promise.all([
    settingsFor(admin, owners),
    contactsFor(admin, owners),
    admin
      .from("notification_log")
      .select("warranty_id, expires_on")
      .eq("kind", "warranty_ending")
      .in(
        "warranty_id",
        rows.map((r) => r.id)
      )
      .then(({ data, error }) => {
        if (error) throw error;
        return data ?? [];
      }),
  ]);
  const alreadySent = new Set(sentRows.map((s) => `${s.warranty_id}|${s.expires_on}`));

  // Group what's due by owner.
  const byOwner = new Map<string, DueWarranty[]>();
  for (const row of rows) {
    const s = settings.get(row.owner);
    const days = s?.warranty_days ?? DEFAULT_SETTINGS.warrantyDays;
    const due = toDue(row, today);
    if (!(s?.warranty_emails ?? DEFAULT_SETTINGS.warrantyEmails)) continue;
    if (due.daysLeft > days) continue;
    if (alreadySent.has(`${row.id}|${row.expires_on}`)) continue;
    byOwner.set(row.owner, [...(byOwner.get(row.owner) ?? []), due]);
  }

  for (const [owner, due] of byOwner) {
    summary.due += due.length;
    const contact = contacts.get(owner);
    if (!contact?.email) {
      summary.skipped += 1;
      continue;
    }
    try {
      await sendEmail(
        buildReminderEmail({
          to: contact.email,
          firstName: contact.firstName,
          warranties: due,
          unsubscribeToken: settings.get(owner)?.unsubscribe_token ?? null,
        })
      );
      summary.emailed += 1;
    } catch (error) {
      // Not logged as sent, so tomorrow's run tries again.
      console.error(`Warranty reminder to user ${owner} failed:`, error);
      summary.failed += 1;
      continue;
    }
    const { error } = await admin.from("notification_log").upsert(
      due.map((w) => ({ user_id: owner, kind: "warranty_ending", warranty_id: w.id, expires_on: w.expiresOn })),
      { onConflict: "user_id,kind,warranty_id,expires_on", ignoreDuplicates: true }
    );
    if (error) console.error(`Sent, but couldn't record the reminder for user ${owner}:`, error);
  }
  return summary;
}

// "Send me a test email": what this person's next reminder would say, sent now and not
// recorded, so the real reminder still goes out. Lists warranties within their chosen window,
// or, if none, the next few to end so there's something to see.
export async function sendTestReminder(admin: SupabaseClient, userId: string): Promise<{ sentTo: string; count: number }> {
  const today = todayInCentral();
  const [settings, contacts] = await Promise.all([settingsFor(admin, [userId]), contactsFor(admin, [userId])]);
  const contact = contacts.get(userId);
  if (!contact?.email) throw new Error("Your account has no email address.");
  const s = settings.get(userId);
  const days = s?.warranty_days ?? DEFAULT_SETTINGS.warrantyDays;

  let rows = await warrantiesEndingSoon(admin, today, days, userId);
  if (rows.length === 0) {
    const { data, error } = await admin
      .from("warranties")
      .select("id, owner, product_or_service, provider, phone, expires_on")
      .eq("owner", userId)
      .gte("expires_on", today)
      .or("length_years.gt.0,length_months.gt.0")
      .order("expires_on")
      .limit(3);
    if (error) throw error;
    rows = (data ?? []) as WarrantyRow[];
  }
  const warranties: DueWarranty[] =
    rows.length > 0
      ? rows.map((r) => toDue(r, today))
      : [
          {
            id: "example",
            item: "Example: water heater",
            provider: "Example Plumbing Co.",
            phone: "",
            expiresOn: addDays(today, days),
            daysLeft: days,
          },
        ];

  await sendEmail(
    buildReminderEmail({
      to: contact.email,
      firstName: contact.firstName,
      warranties,
      unsubscribeToken: s?.unsubscribe_token ?? null,
      test: true,
    })
  );
  return { sentTo: contact.email, count: rows.length };
}
