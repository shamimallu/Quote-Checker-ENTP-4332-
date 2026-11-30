"use client";

import { useState } from "react";
import { formatDay, formatUsd, todayIso } from "@/lib/format";
import {
  addPayment,
  deletePayment,
  PAYMENT_METHOD_LABELS,
  type Payment,
  type PaymentMethod,
} from "@/lib/job-ledger-storage";
import type { PaymentScan } from "@/lib/payment-scan";
import JobPaymentScan from "./JobPaymentScan";
import { input, linkButton, primaryPill, useAction } from "./ui";

// Part of the Money & payments section: the payments made, plus "Scan a document" to fill in
// the whole job from a photo or PDF of a contract, invoice or receipt.
export default function JobPaymentsSection({
  jobId,
  payments,
  editable,
  onScanned,
  onRecordChange,
}: {
  jobId: string;
  payments: Payment[];
  editable: boolean;
  onScanned: (scan: PaymentScan, file: File) => void;
  onRecordChange: () => void;
}) {
  const { busy, error, run } = useAction();
  const total = payments.reduce((s, p) => s + p.amount, 0);

  const remove = (p: Payment) =>
    window.confirm(`Delete the ${formatUsd(p.amount)} payment from ${formatDay(p.paidOn)}?`) &&
    run(async () => {
      await deletePayment(p.id);
      onRecordChange();
    }, "Could not delete that payment. Try again.");

  return (
    <div className="mt-6 border-t border-walnut pt-4">
      {editable && <JobPaymentScan onScanned={onScanned} />}

      <div className={editable ? "mt-6" : ""}>
        <h3 className="flex items-baseline justify-between text-sm font-medium text-beige">
          <span>Payments</span>
          <span className="text-sand">{formatUsd(total)}</span>
        </h3>
        {payments.length === 0 ? (
          <p className="mt-2 text-sm text-sand">No payments logged yet.</p>
        ) : (
          <ul className="mt-2 divide-y divide-walnut">
            {payments.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
                <span className="text-sand">
                  {formatDay(p.paidOn)} · {PAYMENT_METHOD_LABELS[p.method]}
                  {p.note && <span className="text-sand/80"> · {p.note}</span>}
                </span>
                <span className="flex items-center gap-3">
                  <span className="text-beige">{formatUsd(p.amount)}</span>
                  {editable && (
                    <button type="button" disabled={busy} onClick={() => remove(p)} className={linkButton}>
                      Delete
                    </button>
                  )}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {editable && <AddPaymentForm jobId={jobId} onRecordChange={onRecordChange} />}
      {error && <p className="mt-2 text-sm text-red-400">{error}</p>}
    </div>
  );
}

function AddPaymentForm({ jobId, onRecordChange }: { jobId: string; onRecordChange: () => void }) {
  const [amount, setAmount] = useState("");
  const [paidOn, setPaidOn] = useState(todayIso());
  const [method, setMethod] = useState<PaymentMethod>("check");
  const [note, setNote] = useState("");
  const { busy, error, setError, run } = useAction();

  async function add(e: React.FormEvent) {
    e.preventDefault();
    const value = Number(amount);
    if (!(value > 0)) return setError("Enter the amount paid.");
    const ok = await run(async () => {
      await addPayment(jobId, { amount: Math.round(value * 100) / 100, paidOn, method, note });
      onRecordChange();
    }, "Could not save that payment. Try again.");
    if (ok) {
      setAmount("");
      setNote("");
    }
  }

  return (
    <div className="mt-6 border-t border-walnut pt-4">
      <h3 className="text-sm font-medium text-beige">Add one by hand</h3>
      <form onSubmit={add} className="mt-3 grid gap-2 sm:grid-cols-[6.5rem_9.5rem_8rem_minmax(0,1fr)]">
        <input
          type="number"
          min="0.01"
          step="0.01"
          inputMode="decimal"
          aria-label="Amount paid"
          placeholder="Amount"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className={input}
        />
        <input
          type="date"
          aria-label="Date paid"
          value={paidOn}
          onChange={(e) => setPaidOn(e.target.value)}
          className={input}
        />
        <select
          aria-label="How it was paid"
          value={method}
          onChange={(e) => setMethod(e.target.value as PaymentMethod)}
          className={input}
        >
          {Object.entries(PAYMENT_METHOD_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <input
          aria-label="Note (optional)"
          placeholder="Note (optional)"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          className={input}
        />
        <button type="submit" disabled={busy} className={`${primaryPill} whitespace-nowrap sm:col-span-4 sm:justify-self-end`}>
          Add payment
        </button>
      </form>
      {error && <p className="mt-2 text-sm text-red-400">{error}</p>}
    </div>
  );
}
