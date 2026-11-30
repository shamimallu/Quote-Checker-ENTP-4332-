import { NextResponse } from "next/server";
import { emailConfigured } from "@/lib/email";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { sendTestReminder } from "@/lib/warranty-reminders";

// "Send me a test email" on the account page: sends the signed-in person their own reminder now.
export async function POST() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return NextResponse.json({ error: "Please sign in first." }, { status: 401 });

  const admin = createAdminClient();
  if (!admin || !emailConfigured()) {
    return NextResponse.json({ error: "Email reminders aren't set up on this server yet." }, { status: 503 });
  }
  try {
    const result = await sendTestReminder(admin, data.user.id);
    return NextResponse.json(result);
  } catch (error) {
    console.error("Test reminder failed:", error);
    return NextResponse.json({ error: "Couldn't send the test email. See the server log." }, { status: 502 });
  }
}
