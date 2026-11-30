"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { initialFor } from "@/lib/account-types";
import { useAccount } from "@/lib/use-account";

const SIGNED_OUT_NOTICE_MS = 5000;

export function Avatar({ letter, size = "sm" }: { letter: string; size?: "sm" | "lg" }) {
  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center rounded-full bg-primary font-heading text-primary-foreground ${
        size === "lg" ? "h-16 w-16 text-3xl" : "h-9 w-9 text-lg"
      }`}
    >
      {letter}
    </span>
  );
}

// Top right of every page: "Hello, Sam" with a round initial, opening a small menu.
// `compact` (the phone header) shows only the round initial.
export default function AccountMenu({ compact = false }: { compact?: boolean }) {
  const router = useRouter();
  const account = useAccount();
  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [signedOut, setSignedOut] = useState(false);
  const wrapper = useRef<HTMLDivElement>(null);

  // Close the menu on a click outside it or on Escape.
  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!wrapper.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // Hide the "signed out" message after a few seconds.
  useEffect(() => {
    if (!signedOut) return;
    const timer = setTimeout(() => setSignedOut(false), SIGNED_OUT_NOTICE_MS);
    return () => clearTimeout(timer);
  }, [signedOut]);

  async function signOut() {
    setSigningOut(true);
    await createClient().auth.signOut();
    setSigningOut(false);
    setOpen(false);
    setSignedOut(true);
    router.replace("/");
    router.refresh();
  }

  let control: React.ReactNode = null;
  if (account.status === "signed-out") {
    control = (
      <Link
        href="/login"
        className="rounded-full border border-border px-4 py-1.5 text-sm text-foreground transition-colors hover:border-primary hover:text-primary"
      >
        Sign in
      </Link>
    );
  } else if (account.status === "signed-in") {
    const { firstName, email } = account;
    const letter = initialFor(firstName, email);
    control = (
      <div ref={wrapper} className="relative">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-haspopup="true"
          aria-label={compact ? "Your account" : undefined}
          className="flex items-center gap-3 rounded-full py-1 pr-1 pl-1 transition-colors hover:bg-muted/60 sm:pl-4"
        >
          {!compact && (
            <span className="hidden text-sm text-foreground sm:inline">
              <span className="text-muted-foreground">Hello,</span> {firstName || "there"}
            </span>
          )}
          <Avatar letter={letter} />
        </button>

        {open && (
          <div className="absolute right-0 z-50 mt-2 w-64 overflow-hidden rounded-xl border border-border bg-secondary shadow-lg shadow-black/40">
            <div className="border-b border-border px-4 py-3">
              <p className="font-heading text-lg text-foreground">
                {firstName ? `Hello, ${firstName}` : "Hello"}
              </p>
              <p className="truncate text-sm text-muted-foreground">{email}</p>
            </div>
            <nav aria-label="Account" className="flex flex-col p-1.5 text-sm">
              <Link
                href="/account"
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2 text-foreground transition-colors hover:bg-muted"
              >
                Manage account
              </Link>
              <Link
                href="/subscribe"
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2 text-foreground transition-colors hover:bg-muted"
              >
                Plans
              </Link>
              <button
                type="button"
                onClick={signOut}
                disabled={signingOut}
                className="rounded-lg px-3 py-2 text-left text-foreground transition-colors hover:bg-muted disabled:opacity-50"
              >
                {signingOut ? "Signing out…" : "Sign out"}
              </button>
            </nav>
          </div>
        )}
      </div>
    );
  }

  return (
    <>
      {control}

      {/* Announced to screen readers too. */}
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 top-20 z-50 flex justify-center px-4"
      >
        {signedOut && (
          <div className="pointer-events-auto flex items-center gap-3 rounded-full border border-primary/50 bg-secondary px-4 py-2 text-sm text-foreground shadow-lg shadow-black/40">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="h-4 w-4 shrink-0 text-primary"
            >
              <path d="m5 12 5 5L20 7" />
            </svg>
            You&apos;ve signed out. See you next time.
            <button
              type="button"
              onClick={() => setSignedOut(false)}
              aria-label="Dismiss"
              className="text-muted-foreground transition-colors hover:text-primary"
            >
              ✕
            </button>
          </div>
        )}
      </div>
    </>
  );
}
