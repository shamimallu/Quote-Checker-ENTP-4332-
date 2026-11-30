"use client";

import { useState } from "react";
import { addressWithZip, describePercent, zipFromAddress, type AreaPricing } from "@/lib/area-pricing";

// How this job's area compares with the US average, from the ZIP in the job's address.
// `onSave` is left out for people who can only view the job.
export default function LocationPricing({
  address,
  area,
  loading,
  error,
  onSave,
}: {
  address: string;
  area: AreaPricing | null;
  loading: boolean;
  error: string | null;
  onSave?: (address: string) => Promise<void>;
}) {
  const zip = zipFromAddress(address);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(zip ?? "");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const showForm = onSave && (editing || !zip);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!onSave) return;
    if (!/^\d{5}$/.test(draft)) {
      setSaveError("Enter a 5-digit ZIP code.");
      return;
    }
    setSaving(true);
    setSaveError(null);
    try {
      await onSave(addressWithZip(address, draft));
      setEditing(false);
    } catch (error) {
      setSaveError(error instanceof Error && error.message ? error.message : "Could not save the ZIP code.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section aria-labelledby="location-pricing" className="mb-6 rounded-2xl border border-walnut bg-bark p-5">
      <div className="flex items-baseline justify-between gap-4">
        <h2 id="location-pricing" className="font-serif text-xl text-beige">
          Prices in your area
        </h2>
        {onSave && zip && !editing && (
          <button
            type="button"
            onClick={() => {
              setDraft(zip ?? "");
              setSaveError(null);
              setEditing(true);
            }}
            className="text-sm text-caramel underline-offset-4 hover:underline"
          >
            Change ZIP
          </button>
        )}
      </div>

      {loading && <p className="mt-2 text-sm text-sand">Looking up {zip}…</p>}
      {error && <p className="mt-2 text-sm text-red-400">{error}</p>}
      {area && (
        <>
          <p className="mt-2 font-serif text-3xl text-caramel">
            {area.percent > 0 ? "+" : ""}
            {area.percent}%
          </p>
          <p className="mt-1 text-sm text-beige">
            Construction trade wages in the {area.areaName} are {describePercent(area.percent)}.
          </p>
          <p className="mt-1 text-xs text-sand">
            Based on US Bureau of Labor Statistics wages, {area.period}. This reflects labor only, not
            materials, so treat it as a rough guide to prices here.
          </p>
        </>
      )}

      {!zip && (
        <p className="mt-2 text-sm text-sand">
          {onSave
            ? "Enter the home's ZIP code to see how prices there compare with the US average."
            : "This job has no ZIP code yet."}
        </p>
      )}

      {showForm && (
        <form onSubmit={handleSubmit} className="mt-3 flex flex-wrap items-center gap-2">
          <input
            aria-label="ZIP code"
            value={draft}
            onChange={(e) => setDraft(e.target.value.replace(/\D/g, "").slice(0, 5))}
            inputMode="numeric"
            autoComplete="postal-code"
            placeholder="ZIP code"
            className="w-36 rounded-xl border border-walnut bg-espresso px-3 py-2 text-sm text-beige placeholder:text-sand focus:border-caramel focus:outline-none"
          />
          <button
            type="submit"
            disabled={saving || draft.length !== 5}
            className="rounded-full border border-caramel bg-caramel/10 px-5 py-2 text-sm text-caramel transition-colors hover:bg-caramel/20 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? "Saving…" : "Save"}
          </button>
          {editing && (
            <button type="button" onClick={() => setEditing(false)} className="px-2 text-sm text-sand hover:text-beige">
              Cancel
            </button>
          )}
        </form>
      )}
      {showForm && saveError && <p className="mt-2 text-sm text-red-400">{saveError}</p>}
    </section>
  );
}
