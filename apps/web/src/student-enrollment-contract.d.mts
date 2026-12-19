import type { AcademicCourseOffering } from "./course-offering-contract.mjs";
export interface StudentEnrollment {
  resourceId: string; displayName: string; parentResourceType: "course_offering";
  parentResourceId: string; status: "active" | "archived"; createdAt: string; updatedAt: string;
}
export function isStudentOfferingList(value: unknown): value is { items: AcademicCourseOffering[]; limit: number };
export function isMyEnrollmentList(value: unknown): value is { items: StudentEnrollment[]; limit: 100 };
export function isStudentEnrollment(value: unknown): value is StudentEnrollment;
