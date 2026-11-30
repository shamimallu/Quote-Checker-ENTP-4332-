import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

const TOKEN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Turns warranty emails off for whoever owns this token. Public, so it works without signing
// in: from the /unsubscribe page, and from the one-click unsubscribe button email apps show
// (they POST here). Only POST changes anything, so link checkers that open links can't.
export async function POST(request: Request) {
  const token = new URL(request.url).searchParams.get("token") ?? "";
  if (!TOKEN.test(token)) return NextResponse.json({ error: "That link isn't valid." }, { status: 400 });

  const admin = createAdminClient();
  if (!admin) return NextResponse.json({ error: "Unsubscribing isn't set up." }, { status: 503 });

  const { data, error } = await admin
    .from("notification_settings")
    .update({ warranty_emails: false, updated_at: new Date().toISOString() })
    .eq("unsubscribe_token", token)
    .select("user_id");
  if (error) {
    console.error("Unsubscribe failed:", error);
    return NextResponse.json({ error: "Something went wrong. Try again." }, { status: 500 });
  }
  if (!data || data.length === 0) {
    return NextResponse.json({ error: "That link isn't valid." }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
