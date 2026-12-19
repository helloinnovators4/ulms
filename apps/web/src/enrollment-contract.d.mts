export interface ActiveStudentReference { resourceId: string; displayName: string; status: "active"; updatedAt: string }
export interface ActiveCourseOfferingReference {
  _id: string; code: string; title: string; courseId: string; academicTermId: string;
  organizationId: string; status: "active"; gradebookGuardRevision: number; updatedAt: string;
}
export interface EnrollmentResourceReference {
  resourceId: string; displayName: string; parentResourceType: "course_offering";
  parentResourceId: string; status: "active"; updatedAt: string;
}
export function isActiveStudentList(value: unknown): value is { items: ActiveStudentReference[]; limit: number };
export function isActiveCourseOfferingList(value: unknown): value is { items: ActiveCourseOfferingReference[]; limit: number };
export function isEnrollmentResourceList(value: unknown, offeringId: string): value is { items: EnrollmentResourceReference[]; limit: number };
export function isEnrollmentArchiveResult(value: unknown, resourceId: string): boolean;
