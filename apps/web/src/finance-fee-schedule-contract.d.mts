export interface FinanceFeeLine {
  code: string;
  description: string;
  amountMinor: number;
  dueOffsetDays: number;
  refundable: boolean;
}
export interface FinanceFeeSchedule {
  scheduleId: string;
  tenantId: string;
  programId: string;
  cohortId: string | null;
  termId: string;
  currency: string;
  effectiveFrom: string;
  effectiveTo: string | null;
  createdBy: string;
  version: number;
  status: "draft" | "published" | "retired";
  lines: FinanceFeeLine[];
  totalMinor: number;
  publishedBy?: string;
  publishedAt?: string;
  retiredBy?: string;
  retiredAt?: string;
  createdAt: string;
  updatedAt: string;
}
export function isFinanceFeeSchedule(value: unknown): value is FinanceFeeSchedule;
export function isFinanceFeeScheduleList(value: unknown): value is { items: FinanceFeeSchedule[]; limit: number };
