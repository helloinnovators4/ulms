export interface StudentLedgerEntryContract {
  entryId: string; tenantId: string; accountId: string; currency: string;
  direction: "debit" | "credit"; amountMinor: number;
  sourceType: "fee_charge" | "payment" | "scholarship" | "waiver" | "adjustment" | "refund" | "reversal";
  sourceId: string; idempotencyKey: string; effectiveAt: string; recordedAt: string;
  actorId: string; reason: string; reversesEntryId?: string;
}
export interface StudentLedgerContract {
  _id: string; tenantId: string; accountId: string; currency: string;
  entries: StudentLedgerEntryContract[]; balanceMinor: number; revision: number;
  createdAt: string; updatedAt: string;
}
export interface StudentLedgerListContract { items: StudentLedgerContract[]; limit: number; }
export function isStudentLedger(value: unknown): value is StudentLedgerContract;
export function isStudentLedgerList(value: unknown): value is StudentLedgerListContract;
