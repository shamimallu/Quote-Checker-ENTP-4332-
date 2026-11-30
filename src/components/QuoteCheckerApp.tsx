"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import GeminiButton from "@/components/GeminiButton";
import JobBar from "@/components/JobBar";
import LocationPricing from "@/components/LocationPricing";
import QuoteUploadForm from "@/components/QuoteUploadForm";
import QuoteList from "@/components/QuoteList";
import QuoteComparison from "@/components/QuoteComparison";
import { zipFromAddress } from "@/lib/area-pricing";
import { useAreaPricing } from "@/lib/use-area-pricing";
import { updateJobDetails } from "@/lib/job-storage";
import { canEditJob } from "@/lib/job-types";
import { useJobs } from "@/lib/use-jobs";
import { deleteQuote, loadQuotes, saveComparison, saveQuote } from "@/lib/quote-storage";
import {
  MAX_QUOTE_FILE_BYTES,
  MAX_QUOTE_FILE_LABEL,
  type ComparisonResult,
  type ExtractedQuote,
} from "@/lib/quote-types";

export default function QuoteCheckerApp() {
  const { jobs, job, jobsError, selectJob: selectJobId, refreshJobs } = useJobs();
  const jobId = job?.id ?? null;
  const areaPricing = useAreaPricing(job ? zipFromAddress(job.address) : null);
  const [quotes, setQuotes] = useState<ExtractedQuote[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [comparing, setComparing] = useState(false);
  const [compareError, setCompareError] = useState<string | null>(null);
  const [comparison, setComparison] = useState<ComparisonResult | null>(null);

  useEffect(() => {
    if (!jobId) return;
    let cancelled = false;
    loadQuotes(jobId)
      .then(({ quotes, comparison }) => {
        if (cancelled) return;
        setQuotes(quotes);
        setComparison(comparison);
        setUploadError(null);
      })
      .catch(() => !cancelled && setUploadError("Could not load this job's quotes. Check your connection and refresh."));
    return () => {
      cancelled = true;
    };
  }, [jobId]);

  const editable = job ? canEditJob(job) : false;
  const visibleQuotes = job ? quotes : [];

  function selectJob(id: string) {
    setQuotes([]);
    setComparison(null);
    selectJobId(id);
  }

  async function handleSaveAddress(address: string) {
    if (!job) return;
    await updateJobDetails(job.id, { address });
    await refreshJobs(job.id);
  }

  async function handleUpload(file: File) {
    if (!job) return;
    if (file.size > MAX_QUOTE_FILE_BYTES) {
      setUploadError(`That file is too large (${MAX_QUOTE_FILE_LABEL} max). Try a smaller PDF or photo.`);
      return;
    }
    setUploading(true);
    setUploadError(null);
    try {
      const body = new FormData();
      body.append("file", file);
      const res = await fetch("/api/extract-quote", { method: "POST", body });
      // Vercel answers an oversized upload with a plain-text 413, not our JSON.
      const data = await res.json().catch(() => null);
      if (!res.ok || !data) {
        setUploadError(
          res.status === 413
            ? `That file is too large (${MAX_QUOTE_FILE_LABEL} max). Try a smaller PDF or photo.`
            : (data?.error ?? "Could not read that quote. Try again.")
        );
        return;
      }
      const saved = await saveQuote(job.id, { ...(data as Omit<ExtractedQuote, "filePath">), filePath: null }, file);
      setQuotes((list) => [...list, saved]);
      setComparison(null);
    } catch {
      setUploadError("Could not save that quote. Check your connection and that you are signed in.");
    } finally {
      setUploading(false);
    }
  }

  async function handleRemove(id: string) {
    const quote = quotes.find((q) => q.id === id);
    if (!quote) return;
    try {
      await deleteQuote(quote);
    } catch (e) {
      setUploadError(e instanceof Error && e.message ? e.message : "Could not remove that quote. Try again.");
      return;
    }
    setQuotes((list) => list.filter((q) => q.id !== id));
    setComparison(null);
  }

  async function handleCompare() {
    setComparing(true);
    setCompareError(null);
    try {
      const res = await fetch("/api/compare-quotes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quotes, zip: job ? zipFromAddress(job.address) : null }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not compare those quotes.");
      const result = data as ComparisonResult;
      setComparison(result);
      if (editable) {
        await saveComparison(
          quotes.map((q) => q.id),
          result
        ).catch(() => setCompareError("Compared, but could not save the results. They'll be gone after a refresh."));
      }
    } catch (error) {
      setCompareError(error instanceof Error ? error.message : "Could not compare those quotes.");
    } finally {
      setComparing(false);
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-6 py-16">
      <div className="mb-8 flex items-center justify-between">
        <h1 className="font-serif text-3xl text-beige">Quote Checker</h1>
        <Link
          href="/"
          className="rounded-full border border-walnut px-4 py-1.5 text-sm text-beige transition-colors hover:border-caramel hover:text-caramel"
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
          <JobBar key={jobs.length === 0 ? "empty" : "jobs"} jobs={jobs} selected={job} onSelect={selectJob} onChange={refreshJobs} />

          {!job ? (
            <p className="text-sm text-sand">Create a job above to start adding quotes for it.</p>
          ) : (
            <>
              <LocationPricing
                key={job.id}
                address={job.address}
                {...areaPricing}
                onSave={editable ? handleSaveAddress : undefined}
              />
              {editable ? (
                <QuoteUploadForm onUpload={handleUpload} uploading={uploading} error={uploadError} />
              ) : (
                <p className="text-sm text-sand">
                  You can view this job&apos;s quotes. Ask the owner for edit access to add or remove them.
                </p>
              )}
              {!editable && uploadError && <p className="mt-2 text-sm text-red-400">{uploadError}</p>}
              <QuoteList
                quotes={visibleQuotes}
                area={areaPricing.area}
                onRemove={editable ? handleRemove : undefined}
                onCompare={handleCompare}
                comparing={comparing}
                compareError={compareError}
              />
              {comparison && <QuoteComparison result={comparison} />}
            </>
          )}
        </>
      )}

      <GeminiButton quotes={visibleQuotes} comparison={comparison} />
    </main>
  );
}
