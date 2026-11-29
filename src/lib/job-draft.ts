import {
  createContractor,
  listMyContractors,
  updateContractor,
  type Contractor,
} from "@/lib/contractor-storage";
import {
  addChangeOrders,
  addPayments,
  deleteChangeOrder,
  deletePayment,
  updateChangeOrder,
  updatePayment,
  type ChangeOrder,
  type Payment,
  type PaymentMethod,
} from "@/lib/job-ledger-storage";
import { uploadJobFile, type JobFileKind } from "@/lib/job-file-storage";
import { updateJobDetails } from "@/lib/job-storage";
import type { Job, JobDetails, PermitStatus } from "@/lib/job-types";
import type { PaymentScan, ScanDocumentType } from "@/lib/payment-scan";

// Client-only. The "Edit all details" form on Job Files keeps every change here, unsaved,
// until the Save button at the bottom of the page. A scanned document is merged into the same
// draft, so the person checks everything on one page before anything is written.

export const NEW_CONTRACTOR = "__new__";

export type DraftPayment = {
  key: string;
  id: string | null; // null = new row
  amount: string;
  date: string; // the day it was paid
  method: PaymentMethod;
  note: string;
};

export type DraftChangeOrder = { key: string; id: string | null; description: string; cost: string; date: string };

export type JobDraft = {
  title: string;
  address: string;
  description: string;
  permitStatus: PermitStatus;
  permitNumber: string;
  contractorChoice: string; // "" = none, a contractor id, or NEW_CONTRACTOR
  contractorName: string;
  contractorPhone: string;
  contractorLicense: string;
  total: string; // the quoted total (baseline), before change orders
  deposit: string;
  warrantyTerms: string;
  payments: DraftPayment[];
  changeOrders: DraftChangeOrder[];
  file: File | null; // a scanned document waiting to go into Files
  fileKind: JobFileKind;
  keepFile: boolean;
  scanNote: string | null; // what the last scan found, shown at the top of the form
};

const key = () => crypto.randomUUID();
const str = (n: number | null) => (n === null ? "" : String(n));
const num = (s: string) => Math.round(Number(s) * 100) / 100;

export function draftFromRecord(
  job: Job,
  contractor: Contractor | null,
  payments: Payment[],
  changeOrders: ChangeOrder[]
): JobDraft {
  return {
    title: job.title,
    address: job.address,
    description: job.description,
    permitStatus: job.permitStatus,
    permitNumber: job.permitNumber,
    contractorChoice: job.contractorId ?? "",
    contractorName: contractor?.name ?? "",
    contractorPhone: contractor?.phone ?? "",
    contractorLicense: contractor?.licenseNumber ?? "",
    total: str(job.baselineTotal),
    deposit: str(job.baselineDeposit),
    warrantyTerms: job.baselineWarrantyTerms ?? "",
    payments: payments.map((p) => ({
      key: p.id,
      id: p.id,
      amount: String(p.amount),
      date: p.paidOn,
      method: p.method,
      note: p.note,
    })),
    changeOrders: changeOrders.map((c) => ({
      key: c.id,
      id: c.id,
      description: c.description,
      cost: String(c.addedCost),
      date: c.orderedOn,
    })),
    file: null,
    fileKind: "other",
    keepFile: false,
    scanNote: null,
  };
}

const FILE_KIND_FOR: Record<ScanDocumentType, JobFileKind> = {
  invoice: "invoice",
  receipt: "receipt",
  payment_schedule: "other",
  change_order: "other",
  contract: "contract",
  other: "other",
};

// Adds what a scan found to the draft. Fields the job already has are kept (the person can
// still change them by hand); payments and change orders already listed aren't added twice.
export function mergeScan(d: JobDraft, scan: PaymentScan, file: File, myContractors: Contractor[]): JobDraft {
  const next: JobDraft = { ...d };
  if (!next.address && scan.jobAddress) next.address = scan.jobAddress;
  if (!next.description && scan.jobDescription) next.description = scan.jobDescription;
  if (next.permitStatus === "unknown") next.permitStatus = scan.permitStatus;
  if (!next.permitNumber && scan.permitNumber) next.permitNumber = scan.permitNumber;

  if (!next.contractorChoice && scan.contractorName) {
    const match = myContractors.find((c) => c.name.trim().toLowerCase() === scan.contractorName!.toLowerCase());
    next.contractorChoice = match ? match.id : NEW_CONTRACTOR;
    next.contractorName = match?.name ?? scan.contractorName;
    next.contractorPhone = match?.phone || scan.contractorPhone;
    next.contractorLicense = match?.licenseNumber || scan.contractorLicense;
  }

  if (!next.total && scan.quotedTotal !== null) next.total = String(scan.quotedTotal);
  if (!next.deposit && scan.depositAmount !== null) next.deposit = String(scan.depositAmount);
  if (!next.warrantyTerms && scan.warrantyTerms) next.warrantyTerms = scan.warrantyTerms;

  const samePayment = (a: DraftPayment, amount: number, date: string) => num(a.amount) === amount && a.date === date;
  next.payments = [
    ...d.payments,
    ...scan.payments
      .filter((p) => !d.payments.some((x) => samePayment(x, p.amount, p.date)))
      .map((p) => ({ key: key(), id: null, amount: String(p.amount), date: p.date, method: p.method, note: p.note })),
  ];
  const sameChange = (a: DraftChangeOrder, desc: string, cost: number) =>
    num(a.cost) === cost && a.description.trim().toLowerCase() === desc.toLowerCase();
  next.changeOrders = [
    ...d.changeOrders,
    ...scan.changeOrders
      .filter((c) => !d.changeOrders.some((x) => sameChange(x, c.description, c.addedCost)))
      .map((c) => ({ key: key(), id: null, description: c.description, cost: String(c.addedCost), date: c.date })),
  ];

  next.file = file;
  next.fileKind = FILE_KIND_FOR[scan.documentType];
  next.keepFile = true;
  next.scanNote = scan.summary || `Read from ${file.name}.`;
  return next;
}

export const newPaymentRow = (today: string): DraftPayment => ({
  key: key(),
  id: null,
  amount: "",
  date: today,
  method: "check",
  note: "",
});

export const newChangeRow = (today: string): DraftChangeOrder => ({ key: key(), id: null, description: "", cost: "", date: today });

// Problems that stop the draft from saving, in plain English. Empty when it's fine.
export function draftProblems(d: JobDraft): string[] {
  const problems: string[] = [];
  if (!d.title.trim()) problems.push("Give the job a name.");
  if (d.contractorChoice === NEW_CONTRACTOR && !d.contractorName.trim()) problems.push("Add the contractor's name.");
  if (d.total.trim() && !(num(d.total) > 0)) problems.push("The quoted total needs to be above $0.");
  if (d.deposit.trim() && !(num(d.deposit) >= 0)) problems.push("The deposit can't be negative.");
  if (d.payments.some((p) => !(num(p.amount) > 0) || !p.date)) problems.push("Each payment needs an amount above $0 and a date.");
  if (d.changeOrders.some((c) => !c.description.trim() || !c.cost.trim() || !Number.isFinite(num(c.cost)) || !c.date)) {
    problems.push("Each change order needs a description, a cost and a date.");
  }
  return problems;
}

// Writes the draft: payments and change orders first (the part most likely to fail), then the
// contractor and the job's own fields, then the scanned file. Only what changed is sent.
export async function saveDraft(
  job: Job,
  payments: Payment[],
  changeOrders: ChangeOrder[],
  d: JobDraft
): Promise<void> {
  // Payments
  const keptPaymentIds = new Set(d.payments.map((p) => p.id).filter(Boolean));
  for (const p of payments) if (!keptPaymentIds.has(p.id)) await deletePayment(p.id);
  await addPayments(
    job.id,
    d.payments
      .filter((p) => p.id === null)
      .map((p) => ({ amount: num(p.amount), paidOn: p.date, method: p.method, note: p.note }))
  );
  for (const p of d.payments) {
    const before = p.id ? payments.find((x) => x.id === p.id) : undefined;
    if (!before) continue;
    const after = { amount: num(p.amount), paidOn: p.date, method: p.method, note: p.note.trim() };
    const changed =
      after.amount !== before.amount ||
      after.paidOn !== before.paidOn ||
      after.method !== before.method ||
      after.note !== before.note;
    if (changed) await updatePayment(before.id, after);
  }

  // Change orders
  const keptChangeIds = new Set(d.changeOrders.map((c) => c.id).filter(Boolean));
  for (const c of changeOrders) if (!keptChangeIds.has(c.id)) await deleteChangeOrder(c.id);
  await addChangeOrders(
    job.id,
    d.changeOrders
      .filter((c) => c.id === null)
      .map((c) => ({ description: c.description, addedCost: num(c.cost), orderedOn: c.date }))
  );
  for (const c of d.changeOrders) {
    const before = c.id ? changeOrders.find((x) => x.id === c.id) : undefined;
    if (!before) continue;
    const after = { description: c.description.trim(), addedCost: num(c.cost), orderedOn: c.date };
    if (after.description !== before.description || after.addedCost !== before.addedCost || after.orderedOn !== before.orderedOn) {
      await updateChangeOrder(before.id, after);
    }
  }

  // Contractor
  let contractorId: string | null = d.contractorChoice || null;
  const fields = { name: d.contractorName.trim(), phone: d.contractorPhone.trim(), licenseNumber: d.contractorLicense.trim() };
  if (d.contractorChoice === NEW_CONTRACTOR) {
    const existing = (await listMyContractors()).find((c) => c.name.trim().toLowerCase() === fields.name.toLowerCase());
    contractorId = existing ? existing.id : (await createContractor(fields)).id;
  } else if (contractorId) {
    // Edits to an existing contractor are saved only if it's in the person's own list.
    const mine = (await listMyContractors()).find((c) => c.id === contractorId);
    if (mine && fields.name && (mine.name !== fields.name || mine.phone !== fields.phone || mine.licenseNumber !== fields.licenseNumber)) {
      await updateContractor(mine.id, fields);
    }
  }

  // The job row
  const changes: Partial<JobDetails> = {};
  if (d.title.trim() !== job.title) changes.title = d.title.trim();
  if (d.address.trim() !== job.address) changes.address = d.address.trim();
  if (d.description.trim() !== job.description) changes.description = d.description.trim();
  if (d.permitStatus !== job.permitStatus) changes.permitStatus = d.permitStatus;
  if (d.permitNumber.trim() !== job.permitNumber) changes.permitNumber = d.permitNumber.trim();
  if (contractorId !== job.contractorId) changes.contractorId = contractorId;
  const total = d.total.trim() ? num(d.total) : null;
  const deposit = d.deposit.trim() ? num(d.deposit) : null;
  const warranty = d.warrantyTerms.trim() || null;
  if (total !== job.baselineTotal) {
    changes.baselineTotal = total;
    // A total typed or scanned here is no longer the Quote Checker's accepted quote.
    changes.acceptedQuoteId = null;
  }
  if (deposit !== job.baselineDeposit) changes.baselineDeposit = deposit;
  if (warranty !== job.baselineWarrantyTerms) changes.baselineWarrantyTerms = warranty;
  if (Object.keys(changes).length > 0) await updateJobDetails(job.id, changes);

  // The scanned document
  if (d.file && d.keepFile) await uploadJobFile(job.id, d.file, d.fileKind);
}
