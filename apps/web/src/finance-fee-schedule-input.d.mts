export interface FeeScheduleDraftLine {
  code: string;
  description: string;
  amountMinor: number;
  dueOffsetDays: number;
  refundable: boolean;
}
export interface FeeScheduleDraftInput {
  programId: string;
  termId: string;
  currency: string;
  effectiveFrom: string;
  effectiveTo?: string;
  lines: FeeScheduleDraftLine[];
}
export function validateFeeScheduleDraft(input: FeeScheduleDraftInput): string;
