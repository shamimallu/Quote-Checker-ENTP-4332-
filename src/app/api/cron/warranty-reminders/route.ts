import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { emailConfigured } from "@/lib/email";
import { createAdminClient } from "@/lib/supabase/admin";
import { runWarrantyReminders } from "@/lib/warranty-reminders";

// Vercel Cron calls this once a day (see vercel.json) with "Authorization: Bearer <CRON_SECRET>".
// It's public in the proxy, so this secret is the only thing stopping anyone else running it.
function authorized(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const given = Buffer.from(request.headers.get("authorization") ?? "");
  const expected = Buffer.from(`Bearer ${secret}`);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

export async function GET(request: Request) {
  if (!authorized(request)) {
    return NextResponse.json({ error: "Not allowed." }, { status: 401 });
  }
  const admin = createAdminClient();
  if (!admin || !emailConfigured()) {
    return NextResponse.json(
      { error: "Reminders aren't set up: SUPABASE_SECRET_KEY and RESEND_API_KEY are needed." },
      { status: 503 }
    );
  }
  try {
    const summary = await runWarrantyReminders(admin);
    console.log("Warranty reminders:", summary);
    return NextResponse.json(summary);
  } catch (error) {
    console.error("Warranty reminders failed:", error);
    return NextResponse.json({ error: "Reminders failed. See the server log." }, { status: 500 });
  }
}
