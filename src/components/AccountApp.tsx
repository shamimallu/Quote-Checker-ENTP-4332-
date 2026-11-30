"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Avatar } from "@/components/AccountMenu";
import PasswordInput from "@/components/PasswordInput";
import { changeEmail, changePassword, loadAccount, saveDetails } from "@/lib/account-storage";
import {
  initialFor,
  isValidZip,
  MIN_PASSWORD_LENGTH,
  type Account,
  type AccountDetails,
} from "@/lib/account-types";
import {
  loadNotificationSettings,
  saveNotificationSettings,
  sendTestEmail,
} from "@/lib/notification-storage";
import { DEFAULT_SETTINGS, WARRANTY_DAY_CHOICES, type NotificationSettings } from "@/lib/notification-types";
import { notifyAccountChanged } from "@/lib/use-account";
import { usePlanStatus } from "@/lib/use-premium";

const card = "rounded-2xl border border-border bg-secondary p-6";
const input =
  "w-full rounded-lg border border-border bg-background px-3 py-2 text-foreground placeholder:text-muted-foreground/60 focus:border-primary focus:outline-none";
const label = "flex flex-col gap-1 text-sm text-muted-foreground";
const primaryButton =
  "rounded-full bg-primary px-5 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50";

type Result = { ok: boolean; message: string } | null;

function errorText(error: unknown) {
  return error instanceof Error ? error.message : "Something went wrong. Try again.";
}

function ResultLine({ result }: { result: Result }) {
  if (!result) return null;
  return (
    <p role="status" className={`text-sm ${result.ok ? "text-success" : "text-destructive"}`}>
      {result.message}
    </p>
  );
}

const TABS = [
  { id: "details", label: "Personal details", hint: "Name, phone, address" },
  { id: "email", label: "Email", hint: "How you sign in" },
  { id: "password", label: "Password", hint: "Change or set it" },
  { id: "notifications", label: "Notifications", hint: "Warranty reminder emails" },
  { id: "plan", label: "Plan", hint: "Standard or Premium" },
] as const;
type TabId = (typeof TABS)[number]["id"];

// Opening /account#password goes straight to that tab.
function tabFromHash(): TabId {
  if (typeof window === "undefined") return "details";
  const hash = window.location.hash.slice(1);
  return TABS.find((t) => t.id === hash)?.id ?? "details";
}

// Manage account: one tab at a time for personal details, email, password and plan.
export default function AccountApp() {
  const [account, setAccount] = useState<Account | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [tab, setTab] = useState<TabId>(tabFromHash);

  useEffect(() => {
    loadAccount()
      .then(setAccount)
      .catch((error) => setLoadError(errorText(error)));
  }, []);

  function selectTab(id: TabId, focus = false) {
    setTab(id);
    window.history.replaceState(null, "", `#${id}`);
    if (focus) document.getElementById(`tab-${id}`)?.focus();
  }

  // Arrow keys move between tabs, as people expect from a tab list.
  function onTabKey(e: React.KeyboardEvent) {
    const i = TABS.findIndex((t) => t.id === tab);
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (step !== undefined) {
      e.preventDefault();
      selectTab(TABS[(i + step + TABS.length) % TABS.length].id, true);
    } else if (e.key === "Home" || e.key === "End") {
      e.preventDefault();
      selectTab(TABS[e.key === "Home" ? 0 : TABS.length - 1].id, true);
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-8 px-6 py-12">
      <div className="flex items-center gap-4">
        {account && <Avatar size="lg" letter={initialFor(account.details.firstName, account.email)} />}
        <div>
          <h1 className="font-heading text-3xl text-foreground">Manage account</h1>
          <p className="text-muted-foreground">
            {account?.details.firstName ? `Hello, ${account.details.firstName}. ` : ""}
            {account
              ? `Member since ${new Date(account.createdAt).toLocaleDateString("en-US", {
                  month: "long",
                  year: "numeric",
                })}.`
              : "Your details, sign-in and plan."}
          </p>
        </div>
      </div>

      {loadError && (
        <p className={`${card} text-destructive`}>Couldn&apos;t load your account: {loadError}</p>
      )}
      {!account && !loadError && <p className="text-muted-foreground">Loading…</p>}

      {account && (
        <div className="flex flex-col gap-6 md:flex-row md:items-start">
          {/* A column of tabs on wide screens, a scrollable row on phones. */}
          <div
            role="tablist"
            aria-label="Account sections"
            aria-orientation="vertical"
            onKeyDown={onTabKey}
            className="-mx-6 flex gap-2 overflow-x-auto px-6 md:mx-0 md:w-56 md:shrink-0 md:flex-col md:gap-1 md:overflow-visible md:px-0"
          >
            {TABS.map((t) => {
              const active = t.id === tab;
              return (
                <button
                  key={t.id}
                  id={`tab-${t.id}`}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-controls={`panel-${t.id}`}
                  tabIndex={active ? 0 : -1}
                  onClick={() => selectTab(t.id)}
                  className={`shrink-0 rounded-xl px-4 py-2 text-left text-sm transition-colors md:py-3 ${
                    active
                      ? "bg-muted font-medium text-primary"
                      : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                  }`}
                >
                  {t.label}
                  <span className="hidden text-xs font-normal text-muted-foreground md:block">{t.hint}</span>
                </button>
              );
            })}
          </div>

          {/* Every panel stays mounted (just hidden), so switching tabs keeps unsaved typing. */}
          <div className="min-w-0 flex-1">
            <TabPanel id="details" active={tab}>
              <DetailsSection
                initial={account.details}
                loadError={account.detailsError}
                onSaved={(details) =>
                  setAccount({ ...account, details, detailsSaved: true, detailsError: null })
                }
              />
            </TabPanel>
            <TabPanel id="email" active={tab}>
              <EmailSection email={account.email} pendingEmail={account.pendingEmail} />
            </TabPanel>
            <TabPanel id="password" active={tab}>
              <PasswordSection hasPassword={account.hasPassword} />
            </TabPanel>
            <TabPanel id="notifications" active={tab}>
              <NotificationsSection email={account.email} />
            </TabPanel>
            <TabPanel id="plan" active={tab}>
              <PlanSection />
            </TabPanel>
          </div>
        </div>
      )}
    </main>
  );
}

function TabPanel({ id, active, children }: { id: TabId; active: TabId; children: React.ReactNode }) {
  return (
    <div role="tabpanel" id={`panel-${id}`} aria-labelledby={`tab-${id}`} hidden={id !== active}>
      {children}
    </div>
  );
}

function DetailsSection({
  initial,
  loadError,
  onSaved,
}: {
  initial: AccountDetails;
  loadError: string | null;
  onSaved: (details: AccountDetails) => void;
}) {
  const [form, setForm] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Result>(null);

  const changed = (Object.keys(form) as (keyof AccountDetails)[]).some((k) => form[k] !== saved[k]);
  const field = (key: keyof AccountDetails) => ({
    value: form[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
      setForm({ ...form, [key]: e.target.value });
      setResult(null);
    },
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!isValidZip(form.zip.trim())) {
      return setResult({ ok: false, message: "Use a 5-digit ZIP code, like 75201." });
    }
    setBusy(true);
    try {
      const next = await saveDetails(form);
      setForm(next);
      setSaved(next);
      onSaved(next);
      notifyAccountChanged();
      setResult({ ok: true, message: "Saved." });
    } catch (error) {
      setResult({ ok: false, message: errorText(error) });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section aria-labelledby="details-heading" className={card}>
      <h2 id="details-heading" className="font-heading text-xl text-foreground">
        Personal details
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">Only you can see these.</p>
      {loadError && (
        <p className="mt-3 rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-foreground">
          {loadError} Try again later.
        </p>
      )}

      <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className={label}>
            First name
            <input {...field("firstName")} autoComplete="given-name" maxLength={100} className={input} />
          </label>
          <label className={label}>
            Last name
            <input {...field("lastName")} autoComplete="family-name" maxLength={100} className={input} />
          </label>
        </div>
        <label className={label}>
          Phone
          <input
            {...field("phone")}
            type="tel"
            autoComplete="tel"
            maxLength={40}
            placeholder="(555) 123-4567"
            className={input}
          />
        </label>

        <fieldset className="flex flex-col gap-4">
          <legend className="mb-2 text-sm font-medium text-foreground">Home address</legend>
          <label className={label}>
            Street address
            <input {...field("street")} autoComplete="address-line1" maxLength={200} className={input} />
          </label>
          <label className={label}>
            Apartment, unit, etc. (optional)
            <input {...field("unit")} autoComplete="address-line2" maxLength={100} className={input} />
          </label>
          <div className="grid gap-4 sm:grid-cols-[2fr_1fr_1fr]">
            <label className={label}>
              City
              <input {...field("city")} autoComplete="address-level2" maxLength={100} className={input} />
            </label>
            <label className={label}>
              State
              <input
                {...field("state")}
                autoComplete="address-level1"
                maxLength={100}
                placeholder="TX"
                className={input}
              />
            </label>
            <label className={label}>
              ZIP code
              <input
                {...field("zip")}
                autoComplete="postal-code"
                inputMode="numeric"
                maxLength={10}
                className={input}
              />
            </label>
          </div>
        </fieldset>

        <div className="flex items-center gap-4">
          <button type="submit" disabled={busy || !changed} className={primaryButton}>
            {busy ? "Saving…" : "Save details"}
          </button>
          <ResultLine result={result} />
        </div>
      </form>
    </section>
  );
}

function EmailSection({ email, pendingEmail }: { email: string; pendingEmail: string | null }) {
  const [newEmail, setNewEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Result>(null);
  const [waitingFor, setWaitingFor] = useState(pendingEmail);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const next = newEmail.trim();
    if (next.toLowerCase() === email.toLowerCase()) {
      return setResult({ ok: false, message: "That's already your email." });
    }
    setBusy(true);
    try {
      await changeEmail(next);
      setWaitingFor(next);
      setNewEmail("");
      setResult({
        ok: true,
        message: "Check your email for a confirmation link. Your email changes once you click it.",
      });
    } catch (error) {
      setResult({ ok: false, message: errorText(error) });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section aria-labelledby="email-heading" className={card}>
      <h2 id="email-heading" className="font-heading text-xl text-foreground">
        Email
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        You sign in with <span className="text-foreground">{email}</span>. People you share a job with
        see this email.
      </p>
      {waitingFor && (
        <p className="mt-3 rounded-lg border border-warning/40 bg-warning/10 px-3 py-2 text-sm text-foreground">
          Waiting for you to confirm <span className="font-medium">{waitingFor}</span>. Until then, keep
          signing in with your current email.
        </p>
      )}

      <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-4">
        <label className={label}>
          New email
          <input
            type="email"
            required
            autoComplete="email"
            value={newEmail}
            onChange={(e) => {
              setNewEmail(e.target.value);
              setResult(null);
            }}
            className={input}
          />
        </label>
        <div className="flex flex-wrap items-center gap-4">
          <button type="submit" disabled={busy || !newEmail.trim()} className={primaryButton}>
            {busy ? "Sending…" : "Change email"}
          </button>
          <ResultLine result={result} />
        </div>
      </form>
    </section>
  );
}

function PasswordSection({ hasPassword: initiallyHasPassword }: { hasPassword: boolean }) {
  const [hasPassword, setHasPassword] = useState(initiallyHasPassword);
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Result>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (next.length < MIN_PASSWORD_LENGTH) {
      return setResult({ ok: false, message: `Use at least ${MIN_PASSWORD_LENGTH} characters.` });
    }
    if (next !== confirm) {
      return setResult({ ok: false, message: "The new passwords don't match." });
    }
    setBusy(true);
    try {
      await changePassword(hasPassword ? current : null, next);
      setCurrent("");
      setNext("");
      setConfirm("");
      setResult({ ok: true, message: hasPassword ? "Password changed." : "Password set." });
      setHasPassword(true);
    } catch (error) {
      setResult({ ok: false, message: errorText(error) });
    } finally {
      setBusy(false);
    }
  }

  const clear = () => setResult(null);

  return (
    <section aria-labelledby="password-heading" className={card}>
      <h2 id="password-heading" className="font-heading text-xl text-foreground">
        Password
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        {hasPassword
          ? "Change the password you use to sign in."
          : "You sign in with Google. Set a password to also sign in with your email."}
      </p>

      <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-4">
        {hasPassword && (
          <label className={label}>
            Current password
            <PasswordInput
              required
              autoComplete="current-password"
              value={current}
              onChange={(e) => {
                setCurrent(e.target.value);
                clear();
              }}
              className={input}
            />
          </label>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          <label className={label}>
            New password
            <PasswordInput
              required
              minLength={MIN_PASSWORD_LENGTH}
              autoComplete="new-password"
              value={next}
              onChange={(e) => {
                setNext(e.target.value);
                clear();
              }}
              className={input}
            />
          </label>
          <label className={label}>
            Confirm new password
            <PasswordInput
              required
              autoComplete="new-password"
              value={confirm}
              onChange={(e) => {
                setConfirm(e.target.value);
                clear();
              }}
              className={input}
            />
          </label>
        </div>
        <p className="text-xs text-muted-foreground">At least {MIN_PASSWORD_LENGTH} characters.</p>
        <div className="flex flex-wrap items-center gap-4">
          <button type="submit" disabled={busy} className={primaryButton}>
            {busy ? "Saving…" : hasPassword ? "Change password" : "Set password"}
          </button>
          <ResultLine result={result} />
        </div>
      </form>
    </section>
  );
}

function PlanSection() {
  const status = usePlanStatus();
  const text =
    status === "premium"
      ? "You have homi Premium."
      : status === "free"
        ? "You're on the free Standard plan."
        : status === "loading"
          ? "Checking your plan…"
          : "Couldn't check your plan right now.";

  return (
    <section aria-labelledby="plan-heading" className={card}>
      <h2 id="plan-heading" className="font-heading text-xl text-foreground">
        Plan
      </h2>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-4">
        <p className="text-muted-foreground">{text}</p>
        <Link
          href="/subscribe"
          className="rounded-full border border-border px-4 py-1.5 text-sm text-foreground transition-colors hover:border-primary hover:text-primary"
        >
          {status === "premium" ? "Manage billing" : "See plans"}
        </Link>
      </div>
    </section>
  );
}

function NotificationsSection({ email }: { email: string }) {
  const [saved, setSaved] = useState<NotificationSettings | null>(null);
  const [form, setForm] = useState<NotificationSettings>(DEFAULT_SETTINGS);
  const [loadError, setLoadError] = useState(false);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Result>(null);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<Result>(null);

  useEffect(() => {
    loadNotificationSettings()
      .then((settings) => {
        setSaved(settings);
        setForm(settings);
      })
      .catch(() => setLoadError(true));
  }, []);

  const changed =
    saved !== null &&
    (form.warrantyEmails !== saved.warrantyEmails || form.warrantyDays !== saved.warrantyDays);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      await saveNotificationSettings(form);
      setSaved(form);
      setResult({ ok: true, message: "Saved." });
    } catch (error) {
      setResult({ ok: false, message: errorText(error) });
    } finally {
      setBusy(false);
    }
  }

  async function handleTest() {
    setTesting(true);
    setTestResult(null);
    try {
      const { sentTo, count } = await sendTestEmail();
      setTestResult({
        ok: true,
        message:
          count > 0
            ? `Sent to ${sentTo}. It lists your warranties that end soonest.`
            : `Sent to ${sentTo}. You have no warranties ending yet, so it shows an example.`,
      });
    } catch (error) {
      setTestResult({ ok: false, message: errorText(error) });
    } finally {
      setTesting(false);
    }
  }

  return (
    <section aria-labelledby="notifications-heading" className={card}>
      <h2 id="notifications-heading" className="font-heading text-xl text-foreground">
        Notifications
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        We&apos;ll email <span className="text-foreground">{email}</span> before a warranty in your
        Warranty Vault ends, so there&apos;s time to file a claim. You get one reminder per warranty,
        in the morning (Central time).
      </p>

      {loadError && (
        <p className="mt-3 rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-foreground">
          Your notification settings can&apos;t be loaded right now. Try again later.
        </p>
      )}

      <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-4">
        <label className="flex items-start gap-3 text-sm text-foreground">
          <input
            type="checkbox"
            checked={form.warrantyEmails}
            disabled={saved === null}
            onChange={(e) => {
              setForm({ ...form, warrantyEmails: e.target.checked });
              setResult(null);
            }}
            className="mt-0.5 h-4 w-4 accent-primary"
          />
          <span>
            Email me before a warranty ends
            <span className="block text-muted-foreground">You can also stop them from any reminder email.</span>
          </span>
        </label>

        <label className={label}>
          How early
          <select
            value={form.warrantyDays}
            disabled={saved === null || !form.warrantyEmails}
            onChange={(e) => {
              setForm({ ...form, warrantyDays: Number(e.target.value) });
              setResult(null);
            }}
            className={`${input} sm:w-64 disabled:opacity-50`}
          >
            {WARRANTY_DAY_CHOICES.map((days) => (
              <option key={days} value={days}>
                {days} days before it ends
              </option>
            ))}
          </select>
        </label>

        <div className="flex flex-wrap items-center gap-4">
          <button type="submit" disabled={busy || !changed} className={primaryButton}>
            {busy ? "Saving…" : "Save"}
          </button>
          <ResultLine result={result} />
        </div>
      </form>

      <div className="mt-6 border-t border-border pt-5">
        <p className="text-sm text-muted-foreground">See what a reminder looks like.</p>
        <div className="mt-3 flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={handleTest}
            disabled={testing}
            className="rounded-full border border-border px-4 py-1.5 text-sm text-foreground transition-colors hover:border-primary hover:text-primary disabled:opacity-50"
          >
            {testing ? "Sending…" : "Send me a test email"}
          </button>
          <ResultLine result={testResult} />
        </div>
      </div>
    </section>
  );
}
