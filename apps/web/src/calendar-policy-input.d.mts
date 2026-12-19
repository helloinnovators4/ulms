export interface CalendarPolicyHolidayDraft { code: string; name: string; startDate: string; endDate: string }
export interface CalendarPolicyDraftInput {
  policyCode: string; name: string; timezone: string; effectiveFrom: string; effectiveTo: string;
  month: string | number; day: string | number; minimumTerms: string | number; maximumTerms: string | number;
  minimumDurationDays: string | number; maximumDurationDays: string | number; minimumGapDays: string | number;
  maximumGapDays: string | number; registrationWindowDays: string | number; examinationWindowDays: string | number;
  holidays: CalendarPolicyHolidayDraft[];
}
export interface CalendarPolicyPayload {
  policyCode: string; name: string; timezone: string; effectiveFrom: string; effectiveTo: string | null;
  academicYearBoundary: { month: number; day: number };
  termRules: { minimumTerms: number; maximumTerms: number; minimumDurationDays: number; maximumDurationDays: number; minimumGapDays: number; maximumGapDays: number };
  registrationWindowDays: number; examinationWindowDays: number;
  holidays: Array<{ code: string; name: string; startDate: string; endDate: string }>;
}
export function buildCalendarPolicyPayload(draft: CalendarPolicyDraftInput): CalendarPolicyPayload;
