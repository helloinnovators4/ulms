export interface AcademicProgramReference {
  resourceId: string;
  displayName: string;
  parentResourceId?: string;
}
export interface FacultyReference {
  resourceId: string;
  displayName: string;
}
export interface AcademicCourseReference {
  _id: string;
  code: string;
  title: string;
  credits: number;
  status: "active";
}
export interface CurriculumRequirementReference {
  courseId: string;
  requirementType: "required" | "elective";
  credits: number;
  groupCode?: string;
}
export interface CurriculumVersionReference {
  _id: string;
  programId: string;
  version: number;
  title: string;
  description?: string;
  effectiveFrom: string;
  effectiveTo?: string | null;
  requirements: CurriculumRequirementReference[];
  status: "draft" | "published" | "retired";
  updatedBy: string;
  createdAt: string;
  updatedAt: string;
  publishedAt?: string;
  publishedBy?: string;
  retiredAt?: string;
  retiredBy?: string;
  retirementReason?: string;
}
export function isAcademicProgramList(value: unknown): value is { items: AcademicProgramReference[] };
export function isFacultyResourceList(value: unknown): value is { items: FacultyReference[] };
export function isAcademicCourseCatalog(value: unknown): value is { items: AcademicCourseReference[] };
export function isCurriculumList(value: unknown, programId: string): value is { programId: string; items: CurriculumVersionReference[] };
export function isCurriculumMutationResult(value: unknown, programId: string, expected: object, curriculumId?: string, status?: "draft" | "published" | "retired"): boolean;
