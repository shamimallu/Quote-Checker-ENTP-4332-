"use client";

import { useRef, useState } from "react";
import type { Job } from "@/lib/job-types";
import {
  WARRANTY_TYPE_LABELS,
  formatDate,
  getEndDate,
  parseDate,
  MAX_SCAN_FILE_BYTES,
  MAX_SCAN_FILE_LABEL,
  type Warranty,
  type WarrantyScan,
  type WarrantyType,
} from "@/lib/warranty-types";
import { shrinkPhoto } from "@/lib/shrink-photo";
import CameraCapture from "@/components/CameraCapture";

// Adding a warranty: the person either scans it (takes a photo or uploads a PDF, and the AI reads
// it) or types it in themselves. Either way this screen shows the details in editable boxes, sorted
// into sections. After a scan they fix anything wrong or missing by typing, or scan again.

const scanButtonClass =
  "cursor-pointer rounded-full border border-border bg-secondary px-4 py-2 text-sm text-secondary-foreground transition-colors hover:border-primary";

function emptyWarranty(): Warranty {
  return {
    id: crypto.randomUUID(),
    jobId: null,
    item: "",
    warrantyType: "other",
    provider: "",
    phone: "",
    email: "",
    startDate: "",
    lengthYears: 0,
    lengthMonths: 0,
    covered: "",
    notCovered: "",
    document: null,
    createdAt: Date.now(),
  };
}

// Turns what the AI found into a warranty. A new scan replaces every scanned field, so details
// from an earlier file never mix with the new one. The id, job link and created date are kept.
function fromScan(base: Warranty, scan: WarrantyScan, file: File): Warranty {
  const text = (value: string | null) => value?.trim() ?? "";
  const hasLength = scan.lengthYears !== null || scan.lengthMonths !== null;
  return {
    ...base,
    item: text(scan.item),
    warrantyType: scan.warrantyType && scan.warrantyType in WARRANTY_TYPE_LABELS ? scan.warrantyType : "other",
    provider: text(scan.provider),
    phone: text(scan.phone),
    email: text(scan.email),
    startDate:
      scan.startDate && /^\d{4}-\d{2}-\d{2}$/.test(scan.startDate) && !isNaN(parseDate(scan.startDate).getTime())
        ? scan.startDate
        : "",
    lengthYears: hasLength ? Math.max(0, Math.round(scan.lengthYears ?? 0)) : 0,
    lengthMonths: hasLength ? Math.min(11, Math.max(0, Math.round(scan.lengthMonths ?? 0))) : 0,
    covered: text(scan.covered),
    notCovered: text(scan.notCovered),
    document: { name: file.name, type: file.type, blob: file },
  };
}

// What still has to be on the document before the warranty can be saved.
function missingRequired(w: Warranty): string[] {
  const missing: string[] = [];
  if (!w.item.trim()) missing.push("what it covers");
  if (!w.startDate) missing.push("the start date");
  if (w.lengthYears + w.lengthMonths <= 0) missing.push("how long it lasts");
  return missing;
}

const inputClass =
  "w-full rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-foreground placeholder:italic placeholder:text-muted-foreground focus:border-primary focus:outline-none";

// A labeled box the person can fix. Empty means the AI couldn't find it on the document.
function Field({ label, id, children }: { label: string; id: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-xs uppercase tracking-wide text-muted-foreground">{label}</label>
      {children}
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-border bg-background p-4">
      <h3 className="mb-3 font-heading text-base text-foreground">{title}</h3>
      <div className="grid gap-4 sm:grid-cols-3">{children}</div>
    </section>
  );
}

const NOT_FOUND = "Not found — type it in";
const OPTIONAL = "Optional";

export default function WarrantyScanner({
  initial,
  jobs,
  onSave,
  onCancel,
}: {
  initial?: Warranty;
  jobs: Job[]; // jobs this person can add warranties to
  onSave: (warranty: Warranty) => Promise<void>;
  onCancel: () => void;
}) {
  const [warranty, setWarranty] = useState<Warranty>(initial ?? emptyWarranty());
  const [scanned, setScanned] = useState(Boolean(initial)); // is there anything to show yet?
  // "manual" = the person chose to type it in, so empty boxes aren't things the AI missed
  const [mode, setMode] = useState<"scan" | "manual">(initial && !initial.document ? "manual" : "scan");
  const empty = mode === "manual" ? OPTIONAL : NOT_FOUND;
  const [scanning, setScanning] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const phoneCameraRef = useRef<HTMLInputElement>(null);

  async function handleScan(picked: File | undefined) {
    if (!picked) return;
    setScanError(null);
    setSaveError(null);
    const file = await shrinkPhoto(picked);
    if (file.size > MAX_SCAN_FILE_BYTES) {
      setScanError(`That file is too large to read (${MAX_SCAN_FILE_LABEL} max). Try a photo instead of a large PDF.`);
      return;
    }
    setScanning(true);
    try {
      const body = new FormData();
      body.append("file", file);
      const res = await fetch("/api/extract-warranty", { method: "POST", body });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data) {
        setScanError(data?.error ?? "Could not read that file. Try again.");
        return;
      }
      setWarranty((w) => fromScan(w, data as WarrantyScan, file));
      setScanned(true);
      setMode("scan");
    } catch {
      setScanError("Could not reach the server. Check your connection and try again.");
    } finally {
      setScanning(false);
    }
  }

  // Phones and tablets (touch screens) open their own camera app from a file picker; computers
  // ignore that and show a file chooser, so they get the webcam window instead.
  function openCamera() {
    if (window.matchMedia("(pointer: coarse)").matches) phoneCameraRef.current?.click();
    else setCameraOpen(true);
  }

  function set<K extends keyof Warranty>(key: K, value: Warranty[K]) {
    setWarranty((w) => ({ ...w, [key]: value }));
  }

  async function handleSave() {
    if (missingRequired(warranty).length) return;
    setSaveError(null);
    setSaving(true);
    try {
      const trimmed = (["item", "provider", "phone", "email", "covered", "notCovered"] as const).reduce(
        (w, key) => ({ ...w, [key]: w[key].trim() }),
        warranty
      );
      await onSave(trimmed);
    } catch {
      setSaveError("Could not save. Check your connection and that you are signed in, then try again.");
      setSaving(false);
    }
  }

  const end = getEndDate(warranty);
  const missing = missingRequired(warranty);

  // Skip the scan and fill in a blank form by hand.
  function typeItIn() {
    setScanError(null);
    setMode("manual");
    setScanned(true);
  }

  const scanButtons = (
    <div className="flex flex-wrap gap-3">
      <button type="button" onClick={openCamera} disabled={scanning}
        className={`${scanButtonClass} disabled:pointer-events-none disabled:opacity-50`}>
        📷 {scanned ? "Scan again" : "Take a photo"}
      </button>
      {/* Phones: this opens the phone's own camera. Computers use the camera window instead. */}
      <input ref={phoneCameraRef} type="file" accept="image/*" capture="environment" className="sr-only"
        tabIndex={-1} aria-hidden="true"
        onChange={(e) => { handleScan(e.target.files?.[0]); e.target.value = ""; }} />
      <label className={`${scanButtonClass} ${scanning ? "pointer-events-none opacity-50" : ""}`}>
        📄 Upload photo or PDF
        <input type="file" accept="application/pdf,image/*" className="sr-only" disabled={scanning}
          onChange={(e) => { handleScan(e.target.files?.[0]); e.target.value = ""; }} />
      </label>
      {!scanned && (
        <button type="button" onClick={typeItIn} disabled={scanning}
          className={`${scanButtonClass} disabled:pointer-events-none disabled:opacity-50`}>
          ✏️ Type it in myself
        </button>
      )}
    </div>
  );

  return (
    <div className="flex flex-col gap-5 rounded-2xl border border-border bg-card p-6 text-card-foreground">
      <h2 className="font-heading text-xl">{initial ? "Warranty details" : "Add a warranty"}</h2>

      <section aria-label="Scan a photo or PDF" className="flex flex-col gap-3">
        <p className="text-sm">
          {!scanned
            ? "Take a photo of the warranty card, certificate or receipt, or upload a PDF, and we'll read it and sort out the details for you. No document handy? Type it in yourself."
            : mode === "manual"
              ? "Have the document after all? Scan it and we'll fill in the boxes for you."
              : "Wrong document? Scan another one and we'll read it again."}
        </p>
        <p className="text-xs text-muted-foreground">Only photograph the document, not people or your house.</p>
        {scanButtons}
        {cameraOpen && (
          <CameraCapture onClose={() => setCameraOpen(false)}
            onCapture={(photo) => { setCameraOpen(false); handleScan(photo); }} />
        )}
        {scanning && <p className="text-sm text-muted-foreground" role="status">Reading your document…</p>}
        {scanError && <p className="text-sm text-destructive" role="alert">{scanError}</p>}
      </section>

      {scanned && (
        <>
          <p className="text-sm text-muted-foreground">
            {mode === "manual"
              ? "Fill in the details. Boxes marked * are needed; the rest are optional."
              : "Here's what we read. Check it and fix anything that's wrong or missing before saving."}
          </p>

          <Section title="What it covers">
            <Field label="Product or work *" id="item">
              <input id="item" className={inputClass} value={warranty.item} placeholder={empty}
                onChange={(e) => set("item", e.target.value)} />
            </Field>
            <Field label="Warranty type" id="type">
              <select id="type" className={inputClass} value={warranty.warrantyType}
                onChange={(e) => set("warrantyType", e.target.value as WarrantyType)}>
                {Object.entries(WARRANTY_TYPE_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </Field>
          </Section>

          <Section title="Company or contractor">
            <Field label="Name" id="provider">
              <input id="provider" className={inputClass} value={warranty.provider} placeholder={empty}
                onChange={(e) => set("provider", e.target.value)} />
            </Field>
            <Field label="Phone" id="phone">
              <input id="phone" type="tel" className={inputClass} value={warranty.phone} placeholder={empty}
                onChange={(e) => set("phone", e.target.value)} />
            </Field>
            <Field label="Email" id="email">
              <input id="email" type="email" className={inputClass} value={warranty.email} placeholder={empty}
                onChange={(e) => set("email", e.target.value)} />
            </Field>
          </Section>

          <Section title="Dates">
            <Field label="Starts *" id="start">
              <input id="start" type="date" className={`${inputClass} [color-scheme:dark]`} value={warranty.startDate}
                onChange={(e) => set("startDate", e.target.value)} />
            </Field>
            <Field label="Lasts *" id="years">
              <div className="flex items-center gap-2">
                <input id="years" type="number" min={0} max={50} aria-label="Years" className={`${inputClass} w-16! shrink-0`}
                  value={warranty.lengthYears}
                  onChange={(e) => set("lengthYears", Math.max(0, Math.round(Number(e.target.value) || 0)))} />
                <span className="text-xs text-muted-foreground">yrs</span>
                <input type="number" min={0} max={11} aria-label="Months" className={`${inputClass} w-16! shrink-0`}
                  value={warranty.lengthMonths}
                  onChange={(e) => set("lengthMonths", Math.min(11, Math.max(0, Math.round(Number(e.target.value) || 0))))} />
                <span className="text-xs text-muted-foreground">mos</span>
              </div>
            </Field>
            <div>
              <p className="mb-1 text-xs uppercase tracking-wide text-muted-foreground">Ends</p>
              <p className="py-2 text-sm text-foreground">
                {end ? formatDate(end) : <span className="italic text-muted-foreground">Add a start date and length</span>}
              </p>
            </div>
          </Section>

          <section className="grid gap-4 rounded-xl border border-border bg-background p-4 sm:grid-cols-2">
            <Field label="What's covered" id="covered">
              <textarea id="covered" rows={3} className={inputClass} value={warranty.covered} placeholder={empty}
                onChange={(e) => set("covered", e.target.value)} />
            </Field>
            <Field label="What's not covered" id="notCovered">
              <textarea id="notCovered" rows={3} className={inputClass} value={warranty.notCovered} placeholder={empty}
                onChange={(e) => set("notCovered", e.target.value)} />
            </Field>
          </section>

          {warranty.document && (
            <p className="text-sm text-muted-foreground">📎 Saved with this warranty: {warranty.document.name}</p>
          )}

          <div>
            <label htmlFor="job" className="mb-1 block text-sm text-muted-foreground">Link to a job (optional)</label>
            <select id="job" value={warranty.jobId ?? ""}
              onChange={(e) => setWarranty((w) => ({ ...w, jobId: e.target.value || null }))}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-foreground focus:border-primary focus:outline-none">
              <option value="">Not linked to a job</option>
              {jobs.map((job) => (
                <option key={job.id} value={job.id}>{job.title}</option>
              ))}
              {/* keep a link to a job this person can't edit, so saving doesn't drop it */}
              {warranty.jobId && !jobs.some((j) => j.id === warranty.jobId) && (
                <option value={warranty.jobId}>Current job</option>
              )}
            </select>
            <p className="mt-1 text-xs text-muted-foreground">
              Everyone the job is shared with can see this warranty. If the job is deleted, you choose whether to keep it.
            </p>
          </div>

          {missing.length > 0 && (
            <p className="text-sm text-destructive" role="alert">
              Still needed before saving: {missing.join(", ")}.{" "}
              {mode === "manual" ? "Fill it in above." : "Type it in above, or scan the page that shows it."}
            </p>
          )}
          {saveError && <p className="text-sm text-destructive" role="alert">{saveError}</p>}
        </>
      )}

      <div className="flex gap-3">
        {scanned && (
          <button type="button" onClick={handleSave} disabled={saving || scanning || missing.length > 0}
            className="rounded-full bg-primary px-5 py-2 text-sm text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50">
            {saving ? "Saving…" : "Save warranty"}
          </button>
        )}
        <button type="button" onClick={onCancel}
          className="rounded-full border border-border px-5 py-2 text-sm transition-colors hover:border-primary">
          Cancel
        </button>
      </div>
    </div>
  );
}
