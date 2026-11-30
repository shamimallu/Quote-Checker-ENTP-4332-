import { PAYMENT_METHOD_LABELS, type PaymentMethod } from "@/lib/job-ledger-storage";
import { PERMIT_STATUS_LABELS, type PermitStatus } from "@/lib/job-types";

// What the "Scan a document" button in Job Files reads off an invoice, receipt, payment
// schedule, change order or contract: the contractor, the job details, the quoted total and
// warranty, and every payment and change order. Shared by /api/scan-payment and the review card.
// Safe to import from client code (no AI SDKs here).

// Phone photos are shrunk in the browser first; this is the upload limit after that
// (Vercel rejects request bodies over 4.5MB).
export const MAX_SCAN_FILE_BYTES = 4 * 1024 * 1024;
export const MAX_SCAN_FILE_LABEL = "4MB";

export type ScanDocumentType = "invoice" | "receipt" | "payment_schedule" | "change_order" | "contract" | "other";

export const SCAN_DOCUMENT_LABELS: Record<ScanDocumentType, string> = {
  invoice: "Invoice",
  receipt: "Receipt",
  payment_schedule: "Payment schedule",
  change_order: "Change order",
  contract: "Contract",
  other: "Other document",
};

export type ScannedPayment = {
  amount: number;
  date: string; // YYYY-MM-DD: the day it was paid
  method: PaymentMethod;
  note: string;
};

export type ScannedChangeOrder = { description: string; addedCost: number; date: string };

export type PaymentScan = {
  documentType: ScanDocumentType;
  contractorName: string | null;
  contractorPhone: string;
  contractorLicense: string;
  jobAddress: string; // where the work is done
  jobDescription: string; // what the work is / the problem being fixed
  permitStatus: PermitStatus;
  permitNumber: string;
  quotedTotal: number | null; // the original contract or quote total, before change orders
  depositAmount: number | null;
  warrantyTerms: string | null;
  documentTotal: number | null; // the total the document states, if any (may include change orders)
  payments: ScannedPayment[];
  changeOrders: ScannedChangeOrder[];
  summary: string; // one plain-English sentence about the document
};

const METHODS = Object.keys(PAYMENT_METHOD_LABELS) as PaymentMethod[];
const DOC_TYPES = Object.keys(SCAN_DOCUMENT_LABELS) as ScanDocumentType[];
const PERMIT_STATUSES = Object.keys(PERMIT_STATUS_LABELS) as PermitStatus[];

// The JSON shape the AI is asked to fill in (Claude tool input / Gemini response schema).
export const PAYMENT_SCAN_SCHEMA = {
  type: "object" as const,
  properties: {
    documentType: { type: "string", enum: DOC_TYPES, description: "What kind of document this is." },
    contractorName: {
      type: ["string", "null"],
      description: "The contractor or company on the document. Null if not shown.",
    },
    contractorPhone: { type: "string", description: "The contractor's phone number, or an empty string." },
    contractorLicense: { type: "string", description: "The contractor's license number, or an empty string." },
    jobAddress: {
      type: "string",
      description: "The address where the work is done (the job or service address; otherwise the customer's address). Empty if none.",
    },
    jobDescription: {
      type: "string",
      description: "A short plain-English description of the work, e.g. 'Replace central heat pump system'. Empty if unclear.",
    },
    permitStatus: {
      type: "string",
      enum: PERMIT_STATUSES,
      description: "unknown if the document doesn't mention a permit.",
    },
    permitNumber: { type: "string", description: "The permit number, or an empty string." },
    quotedTotal: {
      type: ["number", "null"],
      description: "The original contract or quote total in dollars, BEFORE any change orders. Null if not shown.",
    },
    depositAmount: { type: ["number", "null"], description: "The deposit amount in dollars, if one is stated. Null if none." },
    warrantyTerms: {
      type: ["string", "null"],
      description: "Every warranty on the document, one per line: what it covers, how long, key conditions. Null if none.",
    },
    documentTotal: {
      type: ["number", "null"],
      description: "The overall job or invoice total stated on the document, in dollars. Null if none.",
    },
    payments: {
      type: "array",
      description:
        "Every payment already made on the document (receipts, 'paid', 'received', amounts credited). " +
        "Leave out amounts that are still due or scheduled.",
      items: {
        type: "object",
        properties: {
          amount: { type: "number", description: "Dollars, positive." },
          date: { type: ["string", "null"], description: "YYYY-MM-DD, the date it was paid. Null if no date." },
          method: { type: "string", enum: METHODS, description: "How it was or will be paid; 'other' if not shown." },
          note: { type: "string", description: "A few words, e.g. 'Deposit', 'Final payment', 'Installment 2 of 3'." },
        },
        required: ["amount", "date", "method", "note"],
      },
    },
    changeOrders: {
      type: "array",
      description:
        "Work added to or removed from the original job, with its cost. A credit or removed work is a negative cost. " +
        "Empty if the document has none.",
      items: {
        type: "object",
        properties: {
          description: { type: "string" },
          addedCost: { type: "number" },
          date: { type: ["string", "null"], description: "YYYY-MM-DD, or null." },
        },
        required: ["description", "addedCost", "date"],
      },
    },
    summary: { type: "string", description: "One short, plain-English sentence describing the document." },
  },
  required: [
    "documentType",
    "contractorName",
    "contractorPhone",
    "contractorLicense",
    "jobAddress",
    "jobDescription",
    "permitStatus",
    "permitNumber",
    "quotedTotal",
    "depositAmount",
    "warrantyTerms",
    "documentTotal",
    "payments",
    "changeOrders",
    "summary",
  ],
};

export function paymentScanPrompt(today: string) {
  return (
    `Today is ${today}. This is a document from a home repair job: a receipt, invoice, payment schedule, ` +
    "change order or contract. Read the contractor's details, the job (address, work, permit), the original " +
    "quoted total, the deposit, the warranty terms, each payment already made, and any change orders. Do not invent anything that is not on the document."
  );
}

const isIsoDay = (v: unknown): v is string => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v);
const toNumber = (v: unknown) => (typeof v === "number" ? v : typeof v === "string" ? Number(v.replace(/[$,]/g, "")) : NaN);
const cents = (n: number) => Math.round(n * 100) / 100;

// Cleans up whatever the AI sent back so the review card can trust it.
export function normalizePaymentScan(raw: unknown, today: string): PaymentScan {
  const r = (raw ?? {}) as Record<string, unknown>;
  const total = toNumber(r.documentTotal);
  const quoted = toNumber(r.quotedTotal);
  const deposit = toNumber(r.depositAmount);
  const text = (v: unknown) => (typeof v === "string" ? v.trim() : "");

  const payments: ScannedPayment[] = (Array.isArray(r.payments) ? r.payments : [])
    .map((p: Record<string, unknown>) => {
      const amount = Math.abs(toNumber(p?.amount));
      const date = isIsoDay(p?.date) ? p.date : today;
      const method = METHODS.includes(p?.method as PaymentMethod) ? (p.method as PaymentMethod) : "other";
      return { amount: cents(amount), date, method, note: typeof p?.note === "string" ? p.note.trim() : "" };
    })
    // Only money already paid: anything dated after today is a scheduled payment, so skip it.
    .filter((p) => p.amount > 0 && p.date <= today);

  const changeOrders: ScannedChangeOrder[] = (Array.isArray(r.changeOrders) ? r.changeOrders : [])
    .map((c: Record<string, unknown>) => ({
      description: typeof c?.description === "string" ? c.description.trim() : "",
      addedCost: cents(toNumber(c?.addedCost)),
      date: isIsoDay(c?.date) ? c.date : today,
    }))
    .filter((c) => c.description && Number.isFinite(c.addedCost) && c.addedCost !== 0);

  return {
    documentType: DOC_TYPES.includes(r.documentType as ScanDocumentType) ? (r.documentType as ScanDocumentType) : "other",
    contractorName: typeof r.contractorName === "string" && r.contractorName.trim() ? r.contractorName.trim() : null,
    contractorPhone: text(r.contractorPhone),
    contractorLicense: text(r.contractorLicense),
    jobAddress: text(r.jobAddress),
    jobDescription: text(r.jobDescription),
    permitStatus: PERMIT_STATUSES.includes(r.permitStatus as PermitStatus) ? (r.permitStatus as PermitStatus) : "unknown",
    permitNumber: text(r.permitNumber),
    quotedTotal: Number.isFinite(quoted) && quoted > 0 ? cents(quoted) : null,
    depositAmount: Number.isFinite(deposit) && deposit > 0 ? cents(deposit) : null,
    warrantyTerms: text(r.warrantyTerms) || null,
    documentTotal: Number.isFinite(total) && total > 0 ? cents(total) : null,
    payments,
    changeOrders,
    summary: typeof r.summary === "string" ? r.summary.trim() : "",
  };
}
