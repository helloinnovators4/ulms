/** Canonical persisted assessment states shared by the service and MongoDB validator. */
export const GRADE_ASSESSMENT_STATUSES = [
  'DRAFT',
  'OPEN',
  'SUBMITTED',
  'APPROVED',
  'REJECTED',
  'PUBLISHED',
] as const;

export type GradeAssessmentStatus = (typeof GRADE_ASSESSMENT_STATUSES)[number];
