export type AcademicCourseStatus = "draft" | "active" | "archived";
export type AcademicCourseOfferingStatus = "draft" | "active" | "closed" | "completed" | "cancelled";
export interface AcademicCourse {
  _id: string; tenantId: string; code: string; title: string; description?: string;
  credits: number; departmentId?: string; status: AcademicCourseStatus; version: number;
  createdBy: string; updatedBy: string; createdAt: string; updatedAt: string;
}
export interface AcademicCourseOffering {
  _id: string; tenantId: string; code?: string; title?: string; courseId?: string;
  academicTermId?: string; organizationId?: string; status: AcademicCourseOfferingStatus;
  gradebookGuardRevision?: number; maxEnrollment?: number | null; createdAt: string; updatedAt: string;
}
export interface AcademicCourseList { items: AcademicCourse[]; limit: number; }
export interface CourseOfferingList { items: AcademicCourseOffering[]; limit: number; }
export function isAcademicCourseList(value: unknown): value is AcademicCourseList;
export function isCourseOfferingList(value: unknown): value is CourseOfferingList;

export function isAcademicCourseMutationResult(value: unknown, expected: Record<string, unknown>): value is AcademicCourse;
export function isCourseOfferingMutationResult(value: unknown, expected: Record<string, unknown>): value is AcademicCourseOffering;
export function isCourseOfferingLifecycleResult(value: unknown, resourceId: string, status: AcademicCourseOfferingStatus): boolean;

export function isSingleTenantAcademicRegistryPair(courseList: unknown, offeringList: unknown): boolean;
