export interface CalendarTermDraft { code: string; name: string; startDate: string; endDate: string; registrationStartDate?: string; registrationEndDate?: string; examinationStartDate?: string; examinationEndDate?: string }
export interface CalendarDraftInput { academicYearCode: string; name: string; timezone: string; startDate: string; endDate: string; terms: CalendarTermDraft[]; policyId?: string | null }
export interface CalendarMetadataInput { academicYearCode: string; name: string; timezone: string; startDate: string; endDate: string }
export function buildCalendarDraftPayload(input: CalendarDraftInput): CalendarDraftInput;
export function buildCalendarMetadataPayload(input: CalendarMetadataInput, existingTerms?: CalendarTermDraft[]): CalendarMetadataInput;
export function buildCalendarTermsPayload(terms: CalendarTermDraft[], calendar: CalendarMetadataInput | null): CalendarTermDraft[];
