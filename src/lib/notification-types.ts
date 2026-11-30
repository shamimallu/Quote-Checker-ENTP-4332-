// Mirrors `notification_settings` in supabase/schema.sql.
export type NotificationSettings = {
  warrantyEmails: boolean;
  warrantyDays: number; // how many days before a warranty ends to send the reminder
};

export const WARRANTY_DAY_CHOICES = [7, 14, 30, 60, 90] as const;

// Used until the person saves their own choices (the table's defaults too).
export const DEFAULT_SETTINGS: NotificationSettings = { warrantyEmails: true, warrantyDays: 30 };

// Reminders and "today" follow Central time, like the rest of homi's dates.
export const REMINDER_TIME_ZONE = "America/Chicago";

// Today's date in Central time as YYYY-MM-DD.
export function todayInCentral(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: REMINDER_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

// Whole days from one YYYY-MM-DD date to another.
export function daysBetween(from: string, to: string) {
  const ms = Date.UTC(...ymd(to)) - Date.UTC(...ymd(from));
  return Math.round(ms / 86_400_000);
}

function ymd(value: string): [number, number, number] {
  const [y, m, d] = value.split("-").map(Number);
  return [y, m - 1, d];
}

export function addDays(date: string, days: number) {
  const d = new Date(Date.UTC(...ymd(date)) + days * 86_400_000);
  return d.toISOString().slice(0, 10);
}
