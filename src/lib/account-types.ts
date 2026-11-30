// Mirrors the `account_details` table in supabase/schema.sql.
export type AccountDetails = {
  firstName: string;
  lastName: string;
  phone: string;
  street: string;
  unit: string;
  city: string;
  state: string;
  zip: string;
};

export const EMPTY_DETAILS: AccountDetails = {
  firstName: "",
  lastName: "",
  phone: "",
  street: "",
  unit: "",
  city: "",
  state: "",
  zip: "",
};

// Everything the Manage account page shows.
export type Account = {
  email: string;
  pendingEmail: string | null; // a new email waiting for its confirmation link
  createdAt: string;
  hasPassword: boolean; // false for people who only sign in with Google
  details: AccountDetails;
  detailsSaved: boolean; // false until the person saves the form once
  detailsError: string | null; // set when the details couldn't be loaded
};

export const MIN_PASSWORD_LENGTH = 8; // same rule as sign-up

// The name to greet someone by: their saved first name, else the one Google gave us.
export function greetingName(details: AccountDetails | null, googleName: string | null) {
  return details?.firstName.trim() || googleName?.trim() || "";
}

// One letter for the round badge: first name, else the email.
export function initialFor(name: string, email: string) {
  return (name || email).trim().charAt(0).toUpperCase() || "?";
}

export function isValidZip(zip: string) {
  return zip === "" || /^\d{5}(-\d{4})?$/.test(zip);
}
