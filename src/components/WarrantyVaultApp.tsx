"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import WarrantyCard from "@/components/WarrantyCard";
import WarrantyDetail from "@/components/WarrantyDetail";
import WarrantyScanner from "@/components/WarrantyScanner";
import { loadJobs } from "@/lib/job-storage";
import { canEditJob, type Job } from "@/lib/job-types";
import { deleteWarranty, loadWarranties, saveWarranty } from "@/lib/warranty-storage";
import { getEndDate, getStatus, type Warranty } from "@/lib/warranty-types";

type View =
  | { kind: "list" }
  | { kind: "add" }
  | { kind: "view"; id: string }
  | { kind: "edit"; id: string };

// Soonest-ending first; expired ones at the bottom.
function sortWarranties(list: Warranty[]) {
  const time = (w: Warranty) => getEndDate(w)?.getTime() ?? Infinity;
  return [...list].sort((a, b) => {
    const aExpired = getStatus(a) === "expired";
    const bExpired = getStatus(b) === "expired";
    if (aExpired !== bExpired) return aExpired ? 1 : -1;
    return aExpired ? time(b) - time(a) : time(a) - time(b);
  });
}

export default function WarrantyVaultApp() {
  const [warranties, setWarranties] = useState<Warranty[] | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [view, setView] = useState<View>({ kind: "list" });
  const [jobs, setJobs] = useState<Job[]>([]);

  useEffect(() => {
    loadJobs()
      .then(setJobs)
      .catch(() => setJobs([])); // warranties still work without jobs
  }, []);

  useEffect(() => {
    loadWarranties()
      .then((list) => setWarranties(list))
      .catch(() => {
        setLoadError(true);
        setWarranties([]);
      });
  }, []);

  async function handleSave(warranty: Warranty) {
    const saved = await saveWarranty(warranty);
    setWarranties((list) => [...(list ?? []).filter((w) => w.id !== saved.id), saved]);
    setView({ kind: "view", id: saved.id });
  }

  async function handleDelete(warranty: Warranty) {
    if (!window.confirm(`Delete the "${warranty.item}" warranty? This can't be undone.`)) return;
    try {
      await deleteWarranty(warranty.id);
    } catch (e) {
      window.alert(e instanceof Error && e.message ? e.message : "Could not delete that warranty. Try again.");
      return;
    }
    setWarranties((list) => (list ?? []).filter((w) => w.id !== warranty.id));
    setView({ kind: "list" });
  }

  const list = sortWarranties(warranties ?? []);
  const editableJobs = jobs.filter(canEditJob);
  const jobTitle = (w: Warranty) => jobs.find((j) => j.id === w.jobId)?.title;
  const selected = "id" in view ? list.find((w) => w.id === view.id) : undefined;
  const counts = { active: 0, "ending-soon": 0, expired: 0 };
  list.forEach((w) => counts[getStatus(w)]++);

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-6 py-16">
      <div className="mb-8 flex items-center justify-between gap-4">
        <h1 className="font-serif text-3xl text-beige">Warranty Vault</h1>
        <Link
          href="/"
          className="shrink-0 rounded-full border border-walnut px-4 py-1.5 text-sm text-beige transition-colors hover:border-caramel hover:text-caramel"
        >
          ← Back to home
        </Link>
      </div>

      {view.kind === "add" && (
        <WarrantyScanner jobs={editableJobs} onSave={handleSave} onCancel={() => setView({ kind: "list" })} />
      )}

      {view.kind === "edit" && selected && (
        <WarrantyScanner
          initial={selected}
          jobs={editableJobs}
          onSave={handleSave}
          onCancel={() => setView({ kind: "view", id: selected.id })}
        />
      )}

      {view.kind === "view" && selected && (
        <WarrantyDetail
          warranty={selected}
          jobTitle={jobTitle(selected)}
          onBack={() => setView({ kind: "list" })}
          onEdit={() => setView({ kind: "edit", id: selected.id })}
          onDelete={() => handleDelete(selected)}
        />
      )}

      {view.kind === "list" && (
        <>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-sand">
              {list.length > 0
                ? `${counts.active} active · ${counts["ending-soon"]} ending soon · ${counts.expired} expired`
                : "Keep every warranty for your home in one place."}
            </p>
            <button
              type="button"
              onClick={() => setView({ kind: "add" })}
              className="rounded-full border border-caramel bg-caramel/10 px-4 py-2 text-sm text-caramel transition-colors hover:bg-caramel/20"
            >
              + Add a warranty
            </button>
          </div>

          {loadError && (
            <p className="mb-4 text-sm text-red-400">
              Could not load your warranties. Check your connection and that you are signed in, then refresh.
            </p>
          )}

          {warranties === null ? (
            <p className="text-sm text-sand">Loading…</p>
          ) : list.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-walnut p-10 text-center text-sand">
              No warranties yet. Scan a warranty card, certificate or receipt, or type the details in, to add your first one.
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {list.map((w) => (
                <WarrantyCard key={w.id} warranty={w} jobTitle={jobTitle(w)} onOpen={() => setView({ kind: "view", id: w.id })} />
              ))}
            </div>
          )}
        </>
      )}
    </main>
  );
}
