// SERVER ONLY. Sends email through Resend's API (resend.com), using RESEND_API_KEY.
// EMAIL_FROM is the sender, like "homi <reminders@yourdomain.com>". Until a domain is verified
// in Resend, it must stay "homi <onboarding@resend.dev>", and Resend only delivers to the
// email address that owns the Resend account.

const DEFAULT_FROM = "homi <onboarding@resend.dev>";

export type Email = {
  to: string;
  subject: string;
  html: string;
  text: string;
  unsubscribeUrl?: string; // adds one-click unsubscribe headers (shown by Gmail and others)
};

export function emailConfigured() {
  return Boolean(process.env.RESEND_API_KEY);
}

export async function sendEmail(email: Email): Promise<void> {
  const key = process.env.RESEND_API_KEY;
  if (!key) throw new Error("RESEND_API_KEY is not set.");

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM || DEFAULT_FROM,
      to: [email.to],
      subject: email.subject,
      html: email.html,
      text: email.text,
      ...(email.unsubscribeUrl
        ? {
            headers: {
              "List-Unsubscribe": `<${email.unsubscribeUrl}>`,
              "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
            },
          }
        : {}),
    }),
  });
  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(`Resend refused the email (${response.status}): ${detail.slice(0, 300)}`);
  }
}

// The site's address, for links in emails. On Vercel this is the production domain.
export function siteUrl() {
  if (process.env.APP_URL) return process.env.APP_URL.replace(/\/$/, "");
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  return "http://localhost:3000";
}

export function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
