export type CalendarPolicyStatus = "draft" | "published" | "retired";
export type CalendarPolicy = {
  _id: string; policyCode: string; version: number; name: string; status: CalendarPolicyStatus;
  timezone: string; effectiveFrom: string; effectiveTo: string | null;
  academicYearBoundary: { month: number; day: number };
  termRules: { minimumTerms: number; maximumTerms: number; minimumDurationDays: number; maximumDurationDays: number; minimumGapDays: number; maximumGapDays: number };
  registrationWindowDays: number; examinationWindowDays: number;
  holidays: { code: string; name: string; startDate: string; endDate: string }[];
  createdAt: string; updatedAt?: string;
};
export type CalendarPolicyAudit = {
  _id: string; policyId: string; policyCode: string; version: number;
  action: "draft-created" | "draft-updated" | "published" | "retired";
  reason?: string; actorId: string; occurredAt: string;
};
export function isPolicyList(value: unknown): value is CalendarPolicy[];
export function isPolicyAuditPage(value: unknown): value is CalendarPolicyAudit[];
export function policyAuditCursor(page: CalendarPolicyAudit[]): { before: string; beforeId: string } | null;
export function policyAuditHasDuplicateIds(existing: Set<string>, incoming: CalendarPolicyAudit[]): boolean;

export function isPolicyMutationResult(value: unknown, expected: object, policyId?: string, status?: CalendarPolicyStatus): value is CalendarPolicy;
