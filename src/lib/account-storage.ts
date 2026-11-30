import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import { EMPTY_DETAILS, type Account, type AccountDetails } from "@/lib/account-types";

// Client-only. The signed-in person's own details (`account_details`, private to them) plus
// their email and password, which Supabase Auth keeps.

const COLUMNS = "first_name, last_name, phone, street, unit, city, state, zip";

type DetailsRow = {
  first_name: string;
  last_name: string;
  phone: string;
  street: string;
  unit: string;
  city: string;
  state: string;
  zip: string;
};

function fromRow(row: DetailsRow): AccountDetails {
  return {
    firstName: row.first_name,
    lastName: row.last_name,
    phone: row.phone,
    street: row.street,
    unit: row.unit,
    city: row.city,
    state: row.state,
    zip: row.zip,
  };
}

// The first name Google shared when the person signed in with it, if any.
export function googleFirstName(user: User): string | null {
  const meta = user.user_metadata ?? {};
  const given = typeof meta.given_name === "string" ? meta.given_name : null;
  const full =
    typeof meta.full_name === "string" ? meta.full_name : typeof meta.name === "string" ? meta.name : null;
  return given || full?.trim().split(/\s+/)[0] || null;
}

async function requireUser(): Promise<User> {
  const { data, error } = await createClient().auth.getUser();
  if (error || !data.user) throw new Error("Please sign in first.");
  return data.user;
}

// Saved details, or null if the person hasn't saved any yet.
export async function loadDetails(userId: string): Promise<AccountDetails | null> {
  const { data, error } = await createClient()
    .from("account_details")
    .select(COLUMNS)
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw error;
  return data ? fromRow(data) : null;
}

export async function loadAccount(): Promise<Account> {
  const user = await requireUser();
  // Email and password still work if the details can't be loaded (for example, before
  // supabase/schema.sql has been re-run to add the table).
  let detailsError: string | null = null;
  const saved = await loadDetails(user.id).catch((error) => {
    console.error("Couldn't load account details:", error);
    detailsError = "Your details can't be loaded or saved right now.";
    return null;
  });
  // Until they save the form, start the name from Google so they don't have to type it.
  const meta = user.user_metadata ?? {};
  const details = saved ?? {
    ...EMPTY_DETAILS,
    firstName: googleFirstName(user) ?? "",
    lastName: typeof meta.family_name === "string" ? meta.family_name : "",
  };
  return {
    email: user.email ?? "",
    pendingEmail: user.new_email ?? null,
    createdAt: user.created_at,
    hasPassword: (user.identities ?? []).some((i) => i.provider === "email"),
    details,
    detailsSaved: saved !== null,
    detailsError,
  };
}

export async function saveDetails(details: AccountDetails): Promise<AccountDetails> {
  const user = await requireUser();
  const clean = Object.fromEntries(
    Object.entries(details).map(([key, value]) => [key, value.trim()])
  ) as AccountDetails;
  const { data, error } = await createClient()
    .from("account_details")
    .upsert(
      {
        user_id: user.id,
        first_name: clean.firstName,
        last_name: clean.lastName,
        phone: clean.phone,
        street: clean.street,
        unit: clean.unit,
        city: clean.city,
        state: clean.state,
        zip: clean.zip,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id" }
    )
    .select(COLUMNS);
  if (error) throw error;
  if (!data || data.length === 0) throw new Error("Your details weren't saved. Try again.");
  return fromRow(data[0]);
}

// Supabase emails a confirmation link; the email only changes once it's clicked.
export async function changeEmail(newEmail: string): Promise<void> {
  const { error } = await createClient().auth.updateUser(
    { email: newEmail.trim() },
    { emailRedirectTo: `${window.location.origin}/auth/callback?next=/account` }
  );
  if (error) throw error;
}

// Checks the current password first, so someone using an unlocked computer can't change it.
// People who only use Google have no current password and can set one.
export async function changePassword(currentPassword: string | null, newPassword: string): Promise<void> {
  const supabase = createClient();
  if (currentPassword !== null) {
    const user = await requireUser();
    const { error } = await supabase.auth.signInWithPassword({
      email: user.email ?? "",
      password: currentPassword,
    });
    if (error) throw new Error("Your current password isn't right.");
  }
  const { error } = await supabase.auth.updateUser({ password: newPassword });
  if (error) throw error;
}
