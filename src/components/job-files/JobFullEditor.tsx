"use client";

import type { Contractor } from "@/lib/contractor-storage";
import { formatUsd, todayIso } from "@/lib/format";
import {
  newChangeRow,
  newPaymentRow,
  NEW_CONTRACTOR,
  type DraftChangeOrder,
  type DraftPayment,
  type JobDraft,
} from "@/lib/job-draft";
import { JOB_FILE_KIND_LABELS, type JobFileKind } from "@/lib/job-file-storage";
import { PAYMENT_METHOD_LABELS, type PaymentMethod } from "@/lib/job-ledger-storage";
import { PERMIT_STATUS_LABELS, type PermitStatus } from "@/lib/job-types";
import JobPaymentScan from "./JobPaymentScan";
import { card, input, linkButton, pill, sectionTitle } from "./ui";

const num = (s: string) => Math.round(Number(s) * 100) / 100;
const money = (n: number) => `${n >= 0 ? "+" : "−"}${formatUsd(Math.abs(n))}`;

// "Edit all details": every part of the job on one page as one form. Nothing here is saved
// until the Save button at the bottom of Job Files (see JobFilesApp).
export default function JobFullEditor({
  draft,
  onChange,
  onScanned,
  contractor,
  myContractors,
}: {
  draft: JobDraft;
  onChange: (next: JobDraft) => void;
  onScanned: (scan: import("@/lib/payment-scan").PaymentScan, file: File) => void;
  contractor: Contractor | null; // the job's contractor as saved
  myContractors: Contractor[];
}) {
  const set = (patch: Partial<JobDraft>) => onChange({ ...draft, ...patch });
  const setPayment = (k: string, patch: Partial<DraftPayment>) =>
    set({ payments: draft.payments.map((p) => (p.key === k ? { ...p, ...patch } : p)) });
  const setChange = (k: string, patch: Partial<DraftChangeOrder>) =>
    set({ changeOrders: draft.changeOrders.map((c) => (c.key === k ? { ...c, ...patch } : c)) });

  // Contractor: pick from the person's list (plus the job's current one if it's someone else's).
  const options = [...myContractors];
  if (contractor && !options.some((c) => c.id === contractor.id)) options.unshift(contractor);
  const chosen = options.find((c) => c.id === draft.contractorChoice) ?? null;
  const canEditContractor =
    draft.contractorChoice === NEW_CONTRACTOR || (chosen !== null && myContractors.some((c) => c.id === chosen.id));

  function chooseContractor(value: string) {
    const c = options.find((x) => x.id === value);
    set({
      contractorChoice: value,
      contractorName: value === NEW_CONTRACTOR ? "" : (c?.name ?? ""),
      contractorPhone: c?.phone ?? "",
      contractorLicense: c?.licenseNumber ?? "",
    });
  }

  // Totals, worked out the same way as the Money section.
  const paid = draft.payments.reduce((s, p) => s + (num(p.amount) || 0), 0);
  const changes = draft.changeOrders.reduce((s, c) => s + (num(c.cost) || 0), 0);
  const quoted = draft.total.trim() && Number.isFinite(num(draft.total)) ? num(draft.total) : null;
  const agreed = quoted !== null ? quoted + changes : null;

  return (
    <div className="flex flex-col gap-6">
      <p className="rounded-xl border border-caramel/50 bg-caramel/10 px-4 py-3 text-sm text-beige">
        You&apos;re editing everything on this job. Nothing is saved until you press <b>Save</b> at the bottom.
        {draft.scanNote && <span className="mt-1 block text-sand">Filled in from a scan: {draft.scanNote}</span>}
      </p>

      <section className={card}>
        <h2 className={sectionTitle}>Job details</h2>
        <div className="mt-4 flex flex-col gap-3">
          <Field label="Job name">
            <input value={draft.title} onChange={(e) => set({ title: e.target.value })} className={input} />
          </Field>
          <Field label="Address">
            <input value={draft.address} onChange={(e) => set({ address: e.target.value })} className={input} />
          </Field>
          <Field label="The problem">
            <textarea
              rows={2}
              value={draft.description}
              onChange={(e) => set({ description: e.target.value })}
              className={input}
            />
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Permit">
              <select
                value={draft.permitStatus}
                onChange={(e) => set({ permitStatus: e.target.value as PermitStatus })}
                className={input}
              >
                {Object.entries(PERMIT_STATUS_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Permit number">
              <input value={draft.permitNumber} onChange={(e) => set({ permitNumber: e.target.value })} className={input} />
            </Field>
          </div>
        </div>
      </section>

      <section className={card}>
        <h2 className={sectionTitle}>Contractor</h2>
        <div className="mt-4 flex flex-col gap-3">
          <Field label="Contractor">
            <select value={draft.contractorChoice} onChange={(e) => chooseContractor(e.target.value)} className={input}>
              <option value="">None</option>
              {options.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
              <option value={NEW_CONTRACTOR}>+ New contractor</option>
            </select>
          </Field>
          {draft.contractorChoice && (
            <>
              <Field label="Name">
                <input
                  value={draft.contractorName}
                  disabled={!canEditContractor}
                  onChange={(e) => set({ contractorName: e.target.value })}
                  className={input}
                />
              </Field>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Phone">
                  <input
                    value={draft.contractorPhone}
                    disabled={!canEditContractor}
                    onChange={(e) => set({ contractorPhone: e.target.value })}
                    className={input}
                  />
                </Field>
                <Field label="License">
                  <input
                    value={draft.contractorLicense}
                    disabled={!canEditContractor}
                    onChange={(e) => set({ contractorLicense: e.target.value })}
                    className={input}
                  />
                </Field>
              </div>
              {!canEditContractor && (
                <p className="text-xs text-sand">Only the person who added this contractor can change their details.</p>
              )}
            </>
          )}
        </div>
      </section>

      <section className={card}>
        <h2 className={sectionTitle}>Money &amp; payments</h2>
        <dl className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-5">
          <Figure label="Quoted" value={quoted !== null ? formatUsd(quoted) : "—"} />
          <Figure label="Change orders" value={money(changes)} />
          <Figure label="New total" value={agreed !== null ? formatUsd(agreed) : "—"} />
          <Figure label="Paid" value={formatUsd(paid)} />
          <Figure label="Still owed" value={agreed !== null ? formatUsd(Math.max(agreed - paid, 0)) : "—"} />
        </dl>

        <div className="mt-6 border-t border-walnut pt-4">
          <JobPaymentScan onScanned={onScanned} />
        </div>

        <div className="mt-6 border-t border-walnut pt-4">
          <h3 className="text-sm font-medium text-beige">Quoted total &amp; warranty</h3>
          <div className="mt-2 grid gap-3 sm:grid-cols-2">
            <Field label="Quoted total (before change orders)">
              <input
                type="number"
                min="0.01"
                step="0.01"
                inputMode="decimal"
                value={draft.total}
                onChange={(e) => set({ total: e.target.value })}
                className={input}
              />
            </Field>
            <Field label="Deposit">
              <input
                type="number"
                min="0"
                step="0.01"
                inputMode="decimal"
                value={draft.deposit}
                onChange={(e) => set({ deposit: e.target.value })}
                className={input}
              />
            </Field>
          </div>
          <div className="mt-3">
            <Field label="Warranty terms">
              <textarea
                rows={Math.min(8, Math.max(2, draft.warrantyTerms.split("\n").length))}
                value={draft.warrantyTerms}
                onChange={(e) => set({ warrantyTerms: e.target.value })}
                className={input}
              />
            </Field>
          </div>
        </div>

        <div className="mt-6 border-t border-walnut pt-4">
          <h3 className="text-sm font-medium text-beige">Payments</h3>
          {draft.payments.length === 0 && <p className="mt-2 text-sm text-sand">No payments yet.</p>}
          <ul className="mt-2 flex flex-col gap-4">
            {draft.payments.map((p) => (
              <li key={p.key} className="grid gap-2 sm:grid-cols-[6.5rem_9.5rem_minmax(0,1fr)]">
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  inputMode="decimal"
                  aria-label="Amount"
                  placeholder="Amount"
                  value={p.amount}
                  onChange={(e) => setPayment(p.key, { amount: e.target.value })}
                  className={input}
                />
                <input
                  type="date"
                  aria-label="Date paid"
                  value={p.date}
                  onChange={(e) => setPayment(p.key, { date: e.target.value })}
                  className={input}
                />
                <select
                  aria-label="How it was paid"
                  value={p.method}
                  onChange={(e) => setPayment(p.key, { method: e.target.value as PaymentMethod })}
                  className={input}
                >
                  {Object.entries(PAYMENT_METHOD_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
                <input
                  aria-label="Note"
                  placeholder="Note (optional)"
                  value={p.note}
                  onChange={(e) => setPayment(p.key, { note: e.target.value })}
                  className={`${input} sm:col-span-2`}
                />
                <button
                  type="button"
                  onClick={() => set({ payments: draft.payments.filter((x) => x.key !== p.key) })}
                  className={`${linkButton} sm:justify-self-end`}
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={() => set({ payments: [...draft.payments, newPaymentRow(todayIso())] })}
            className={`${pill} mt-3`}
          >
            + Add a payment
          </button>
        </div>

        <div className="mt-6 border-t border-walnut pt-4">
          <h3 className="text-sm font-medium text-beige">Change orders</h3>
          {draft.changeOrders.length === 0 && <p className="mt-2 text-sm text-sand">No change orders.</p>}
          <ul className="mt-2 flex flex-col gap-2">
            {draft.changeOrders.map((c) => (
              <li key={c.key} className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_6rem_9.5rem_auto] sm:items-center">
                <input
                  aria-label="What changed"
                  placeholder="What changed"
                  value={c.description}
                  onChange={(e) => setChange(c.key, { description: e.target.value })}
                  className={input}
                />
                <input
                  type="number"
                  step="0.01"
                  inputMode="decimal"
                  aria-label="Added cost (negative for a credit)"
                  placeholder="Cost"
                  value={c.cost}
                  onChange={(e) => setChange(c.key, { cost: e.target.value })}
                  className={input}
                />
                <input
                  type="date"
                  aria-label="Date agreed"
                  value={c.date}
                  onChange={(e) => setChange(c.key, { date: e.target.value })}
                  className={input}
                />
                <button
                  type="button"
                  onClick={() => set({ changeOrders: draft.changeOrders.filter((x) => x.key !== c.key) })}
                  className={linkButton}
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={() => set({ changeOrders: [...draft.changeOrders, newChangeRow(todayIso())] })}
            className={`${pill} mt-3`}
          >
            + Add a change order
          </button>
        </div>
      </section>

      {draft.file && (
        <section className={card}>
          <h2 className={sectionTitle}>Files</h2>
          <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-sand">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={draft.keepFile}
                onChange={(e) => set({ keepFile: e.target.checked })}
                className="h-4 w-4 accent-caramel"
              />
              Keep <span className="text-beige">{draft.file.name}</span> in Files as
            </label>
            <select
              aria-label="What kind of file"
              value={draft.fileKind}
              onChange={(e) => set({ fileKind: e.target.value as JobFileKind })}
              className={input}
            >
              {Object.entries(JOB_FILE_KIND_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
        </section>
      )}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1 text-xs text-sand">
      {label}
      {children}
    </label>
  );
}

function Figure({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-sand">{label}</dt>
      <dd className="text-beige">{value}</dd>
    </div>
  );
}
