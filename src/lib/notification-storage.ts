import { createClient } from "@/lib/supabase/client";
import { currentUserId } from "@/lib/supabase/current-user";
import { DEFAULT_SETTINGS, type NotificationSettings } from "@/lib/notification-types";

// Client-only. The signed-in person's own reminder settings (`notification_settings`).

export async function loadNotificationSettings(): Promise<NotificationSettings> {
  const userId = await currentUserId();
  const { data, error } = await createClient()
    .from("notification_settings")
    .select("warranty_emails, warranty_days")
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw error;
  return data
    ? { warrantyEmails: data.warranty_emails, warrantyDays: data.warranty_days }
    : DEFAULT_SETTINGS;
}

export async function saveNotificationSettings(settings: NotificationSettings): Promise<void> {
  const userId = await currentUserId();
  const { data, error } = await createClient()
    .from("notification_settings")
    .upsert(
      {
        user_id: userId,
        warranty_emails: settings.warrantyEmails,
        warranty_days: settings.warrantyDays,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id" }
    )
    .select("user_id");
  if (error) throw error;
  if (!data || data.length === 0) throw new Error("Your settings weren't saved. Try again.");
}

export async function sendTestEmail(): Promise<{ sentTo: string; count: number }> {
  const res = await fetch("/api/notifications/test", { method: "POST" });
  const data = (await res.json().catch(() => ({}))) as { error?: string; sentTo?: string; count?: number };
  if (!res.ok) throw new Error(data.error ?? "Couldn't send the test email.");
  return { sentTo: data.sentTo ?? "", count: data.count ?? 0 };
}
