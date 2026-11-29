"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import JobBar from "@/components/JobBar";
import JobAlerts from "@/components/job-files/JobAlerts";
import JobContractorSection from "@/components/job-files/JobContractorSection";
import JobDetailsSection from "@/components/job-files/JobDetailsSection";
import JobDocumentsSection from "@/components/job-files/JobDocumentsSection";
import JobFullEditor from "@/components/job-files/JobFullEditor";
import JobMoneySection from "@/components/job-files/JobMoneySection";
import { pill, primaryPill } from "@/components/job-files/ui";
import { getContractor, listMyContractors, type Contractor } from "@/lib/contractor-storage";
import { getJobAlerts } from "@/lib/job-alerts";
import { draftFromRecord, draftProblems, mergeScan, saveDraft, type JobDraft } from "@/lib/job-draft";
import { listJobFiles, type JobFile } from "@/lib/job-file-storage";
import { loadLedger, type ChangeOrder, type Payment } from "@/lib/job-ledger-storage";
import { canEditJob } from "@/lib/job-types";
import { loadQuotes } from "@/lib/quote-storage";
import type { PaymentScan } from "@/lib/payment-scan";
import type { ExtractedQuote } from "@/lib/quote-types";
import { currentUserId } from "@/lib/supabase/current-user";
import { useJobs } from "@/lib/use-jobs";
import { countWarrantiesForJob } from "@/lib/warranty-storage";

// Everything on one job besides the job row itself.
type JobRecord = {
  jobId: string;
  quotes: ExtractedQuote[];
  payments: Payment[];
  changeOrders: ChangeOrder[];
  files: JobFile[];
  linkedWarranties: number;
  contractor: Contractor | null;
  myContractors: Contractor[];
  userId: string;
};

async function loadJobRecord(jobId: string, contractorId: string | null): Promise<JobRecord> {
  const [quotes, ledger, files, linkedWarranties, contractor, myContractors, userId] = await Promise.all([
    loadQuotes(jobId).then((r) => r.quotes),
    loadLedger(jobId),
    listJobFiles(jobId),
    countWarrantiesForJob(jobId),
    contractorId ? getContractor(contractorId) : Promise.resolve(null),
    listMyContractors(),
    currentUserId(),
  ]);
  return { jobId, quotes, ...ledger, files, linkedWarranties, contractor, myContractors, userId };
}

// Job Files: a neutral record of one repair job, from quote to finished work.
export default function JobFilesApp() {
  const { jobs, job, jobsError, selectJob, refreshJobs } = useJobs();
  const [record, setRecord] = useState<JobRecord | null>(null);
  const [recordError, setRecordError] = useState(false);
  const [version, setVersion] = useState(0); // bumped to reload the record after a change

  const jobId = job?.id ?? null;
  const contractorId = job?.contractorId ?? null;

  useEffect(() => {
    if (!jobId) return;
    let cancelled = false;
    loadJobRecord(jobId, contractorId)
      .then((r) => {
        if (cancelled) return;
        setRecord(r);
        setRecordError(false);
      })
      .catch(() => !cancelled && setRecordError(true));
    return () => {
      cancelled = true;
    };
  }, [jobId, contractorId, version]);

  const current = record && job && record.jobId === job.id ? record : null;
  const editable = job ? canEditJob(job) : false;
  const onJobChange = () => refreshJobs(jobId);
  const onRecordChange = () => setVersion((v) => v + 1);

  // "Edit all details": unsaved changes to the whole job, kept until Save or Cancel. Tied to
  // the job it was started on, so switching jobs drops it.
  const [editState, setEditState] = useState<{ jobId: string; draft: JobDraft } | null>(null);
  const draft = editState && editState.jobId === jobId ? editState.draft : null;
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Ask before leaving the page with unsaved changes.
  useEffect(() => {
    if (!draft) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [draft]);

  const freshDraft = () =>
    job && current ? draftFromRecord(job, current.contractor, current.payments, current.changeOrders) : null;

  function startEditing() {
    const d = freshDraft();
    if (!d || !jobId) return;
    setSaveError(null);
    setEditState({ jobId, draft: d });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cancelEditing() {
    if (window.confirm("Throw away the changes you haven't saved?")) {
      setEditState(null);
      setSaveError(null);
    }
  }

  // A scan opens the full-page form with what it found filled in (nothing is saved yet).
  function onScanned(scan: PaymentScan, file: File) {
    const base = draft ?? freshDraft();
    if (!base || !jobId || !current) return;
    setSaveError(null);
    setEditState({ jobId, draft: mergeScan(base, scan, file, current.myContractors) });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function saveAll() {
    if (!draft || !job || !current) return;
    const problems = draftProblems(draft);
    if (problems.length > 0) return setSaveError(problems.join(" "));
    setSaving(true);
    setSaveError(null);
    try {
      await saveDraft(job, current.payments, current.changeOrders, draft);
      setEditState(null);
    } catch (e) {
      setSaveError(e instanceof Error && e.message ? e.message : "Could not save everything. Try again.");
    } finally {
      // Reload either way, so the page shows what did get saved.
      await refreshJobs(jobId);
      onRecordChange();
      setSaving(false);
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-6 py-16">
      <div className="mb-8 flex items-center justify-between gap-4">
        <h1 className="font-serif text-3xl text-beige">Job Files</h1>
        <Link
          href="/"
          className="shrink-0 rounded-full border border-walnut px-4 py-1.5 text-sm text-beige transition-colors hover:border-caramel hover:text-caramel"
        >
          ← Back to home
        </Link>
      </div>

      {jobs === null ? (
        <p className="text-sm text-sand">Loading your jobs…</p>
      ) : (
        <>
          {jobsError && (
            <p className="mb-4 text-sm text-red-400">
              Could not load your jobs. Check your connection and that you are signed in, then refresh.
            </p>
          )}
          <JobBar
            key={jobs.length === 0 ? "empty" : "jobs"}
            jobs={jobs}
            selected={job}
            onSelect={selectJob}
            onChange={refreshJobs}
          />

          {!job ? (
            <p className="text-sm text-sand">Create a job above to start its record.</p>
          ) : recordError ? (
            <p className="text-sm text-red-400">Could not load this job. Check your connection and refresh.</p>
          ) : !current ? (
            <p className="text-sm text-sand">Loading this job…</p>
          ) : draft ? (
            <JobFullEditor
              draft={draft}
              onChange={(next) => setEditState({ jobId: job.id, draft: next })}
              onScanned={onScanned}
              contractor={current.contractor}
              myContractors={current.myContractors}
            />
          ) : (
            <div className="flex flex-col gap-6">
              <JobAlerts
                alerts={getJobAlerts({
                  job,
                  payments: current.payments,
                  changeOrders: current.changeOrders,
                  files: current.files,
                  linkedWarranties: current.linkedWarranties,
                })}
              />
              {!editable && (
                <p className="text-sm text-sand">
                  You can view this job. Ask the owner for edit access to make changes.
                </p>
              )}
              <JobDetailsSection key={job.id} job={job} editable={editable} onJobChange={onJobChange} />
              <JobContractorSection
                key={`contractor-${job.id}`}
                job={job}
                contractor={current.contractor}
                myContractors={current.myContractors}
                editable={editable}
                userId={current.userId}
                onJobChange={onJobChange}
                onRecordChange={onRecordChange}
              />
              <JobMoneySection
                key={`money-${job.id}`}
                job={job}
                quotes={current.quotes}
                payments={current.payments}
                changeOrders={current.changeOrders}
                editable={editable}
                onJobChange={onJobChange}
                onScanned={onScanned}
                onRecordChange={onRecordChange}
              />
              <JobDocumentsSection
                key={`files-${job.id}`}
                jobId={job.id}
                files={current.files}
                editable={editable}
                onRecordChange={onRecordChange}
              />
            </div>
          )}
          {job && current && editable && (
            <div className="sticky bottom-4 z-10 mt-8 flex flex-wrap items-center justify-end gap-3 rounded-2xl border border-walnut bg-bark/95 px-5 py-3 shadow-lg backdrop-blur">
              <p className="mr-auto text-sm text-sand">
                {saveError ? (
                  <span className="text-red-400">{saveError}</span>
                ) : draft ? (
                  "You have changes that aren't saved yet."
                ) : (
                  "Everything on this job is saved."
                )}
              </p>
              {draft ? (
                <button type="button" disabled={saving} onClick={cancelEditing} className={pill}>
                  Cancel
                </button>
              ) : (
                <button type="button" onClick={startEditing} className={pill}>
                  Edit all details
                </button>
              )}
              <button type="button" disabled={!draft || saving} onClick={saveAll} className={primaryPill}>
                {saving ? "Saving…" : "Save"}
              </button>
            </div>
          )}
        </>
      )}
    </main>
  );
}
