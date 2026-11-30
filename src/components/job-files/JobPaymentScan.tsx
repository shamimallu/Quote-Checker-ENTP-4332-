"use client";

import { useRef, useState } from "react";
import { todayIso } from "@/lib/format";
import { MAX_JOB_FILE_BYTES } from "@/lib/job-file-storage";
import { MAX_SCAN_FILE_BYTES, MAX_SCAN_FILE_LABEL, type PaymentScan } from "@/lib/payment-scan";
import { shrinkImage } from "@/lib/shrink-image";
import { pill, primaryPill } from "./ui";

// "Scan a document": take a photo of (or upload) a contract, invoice, receipt, payment schedule
// or change order. The AI reads it and hands the result to onScanned, which opens the
// "Edit all details" form with everything filled in. Nothing is saved until Save is pressed.
export default function JobPaymentScan({ onScanned }: { onScanned: (scan: PaymentScan, file: File) => void }) {
  const cameraRef = useRef<HTMLInputElement>(null);
  const uploadRef = useRef<HTMLInputElement>(null);
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onPick(picked: File | undefined) {
    if (cameraRef.current) cameraRef.current.value = "";
    if (uploadRef.current) uploadRef.current.value = "";
    if (!picked) return;
    setError(null);
    setScanning(true);
    try {
      const small = await shrinkImage(picked);
      if (small.size > MAX_SCAN_FILE_BYTES) {
        throw new Error(`That file is over ${MAX_SCAN_FILE_LABEL}. Try a photo or a shorter PDF.`);
      }
      const form = new FormData();
      form.append("file", small);
      form.append("today", todayIso());
      const res = await fetch("/api/scan-payment", { method: "POST", body: form });
      const body = await res.json().catch(() => null);
      if (!res.ok || !body) throw new Error(body?.error || "Could not read that document. Try again.");
      // Keep the original in Files when it fits; otherwise the shrunk copy.
      onScanned(body as PaymentScan, picked.size <= MAX_JOB_FILE_BYTES ? picked : small);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not read that document. Try again.");
    } finally {
      setScanning(false);
    }
  }

  return (
    <div className="rounded-xl border border-dashed border-walnut p-4">
      <h3 className="text-sm font-medium text-beige">Scan a document</h3>
      <p className="mt-1 text-xs text-sand">
        Take a photo or upload a PDF of a contract, invoice, receipt, payment schedule or change order. homi reads the
        contractor, job details, quote, warranty, payments and change orders and fills them in on this page for you
        to check before you press Save.
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button type="button" disabled={scanning} onClick={() => cameraRef.current?.click()} className={primaryPill}>
          Take a photo
        </button>
        <button type="button" disabled={scanning} onClick={() => uploadRef.current?.click()} className={pill}>
          Upload a file
        </button>
        {scanning && <span className="text-sm text-sand">Reading the document…</span>}
        <input ref={cameraRef} type="file" accept="image/*" capture="environment" hidden onChange={(e) => onPick(e.target.files?.[0])} />
        <input
          ref={uploadRef}
          type="file"
          accept="application/pdf,image/jpeg,image/png,image/webp"
          hidden
          onChange={(e) => onPick(e.target.files?.[0])}
        />
      </div>
      {error && <p className="mt-2 text-sm text-red-400">{error}</p>}
    </div>
  );
}
