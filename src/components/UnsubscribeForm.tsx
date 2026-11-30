"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

// Asks before unsubscribing, so an email app or link checker opening the link changes nothing.
export default function UnsubscribeForm() {
  const token = useSearchParams().get("token") ?? "";
  const [state, setState] = useState<"ready" | "busy" | "done" | "error">("ready");
  const [error, setError] = useState("");

  async function unsubscribe() {
    setState("busy");
    try {
      const res = await fetch(`/api/notifications/unsubscribe?token=${encodeURIComponent(token)}`, {
        method: "POST",
      });
      if (res.ok) return setState("done");
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      setError(data.error ?? "Something went wrong. Try again.");
    } catch {
      setError("Something went wrong. Try again.");
    }
    setState("error");
  }

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-6 py-16">
      <div className="rounded-2xl border border-border bg-secondary p-6">
        <h1 className="font-heading text-2xl text-foreground">Warranty reminder emails</h1>
        {state === "done" ? (
          <>
            <p className="mt-3 text-muted-foreground">
              You&apos;re unsubscribed. We won&apos;t email you about warranties ending.
            </p>
            <p className="mt-3 text-sm text-muted-foreground">
              Changed your mind? Turn them back on in{" "}
              <Link href="/account#notifications" className="text-primary underline underline-offset-2">
                Manage account
              </Link>
              .
            </p>
          </>
        ) : (
          <>
            <p className="mt-3 text-muted-foreground">
              Stop getting emails before your warranties end? You can turn them back on any time in
              Manage account.
            </p>
            {state === "error" && <p className="mt-3 text-sm text-destructive">{error}</p>}
            <button
              type="button"
              onClick={unsubscribe}
              disabled={!token || state === "busy"}
              className="mt-5 rounded-full bg-primary px-5 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {state === "busy" ? "Unsubscribing…" : "Unsubscribe"}
            </button>
            {!token && <p className="mt-3 text-sm text-destructive">This link is missing its code.</p>}
          </>
        )}
      </div>
    </main>
  );
}
