"use client";

import { useEffect, useState } from "react";
import { isAuthRetryableFetchError } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import { googleFirstName, loadDetails } from "@/lib/account-storage";
import { greetingName } from "@/lib/account-types";

// Who is signed in, for the greeting and round badge in the top right.
export type AccountSummary =
  | { status: "loading" }
  | { status: "signed-out" }
  | { status: "signed-in"; email: string; firstName: string };

const listeners = new Set<() => void>();

// Call after saving the account page so the greeting picks up a new name straight away.
export function notifyAccountChanged() {
  listeners.forEach((l) => l());
}

async function loadSummary(): Promise<AccountSummary> {
  const { data, error } = await createClient().auth.getUser();
  const user = data.user;
  if (!user) {
    // A network problem is "unknown", not signed out: keep what is showing.
    if (error && isAuthRetryableFetchError(error)) throw error;
    return { status: "signed-out" };
  }
  // The details table may not exist yet (schema not re-run) or be unreachable: still greet them.
  const details = await loadDetails(user.id).catch(() => null);
  return {
    status: "signed-in",
    email: user.email ?? "",
    firstName: greetingName(details, googleFirstName(user)),
  };
}

export function useAccount(): AccountSummary {
  const [summary, setSummary] = useState<AccountSummary>({ status: "loading" });

  useEffect(() => {
    let cancelled = false;
    const refresh = () => {
      // On a network error keep what's showing rather than claiming they signed out.
      loadSummary()
        .catch(() => null)
        .then((next) => {
          if (next && !cancelled) setSummary(next);
        });
    };
    refresh();
    listeners.add(refresh);
    const { data } = createClient().auth.onAuthStateChange((event) => {
      // Supabase advises against awaiting its own calls inside this callback, so defer.
      if (event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "USER_UPDATED") {
        setTimeout(refresh, 0);
      }
    });
    return () => {
      cancelled = true;
      listeners.delete(refresh);
      data.subscription.unsubscribe();
    };
  }, []);

  return summary;
}
