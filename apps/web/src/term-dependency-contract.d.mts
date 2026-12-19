export type AcademicTermDependencyType = "timetable" | "course-offering" | "enrolment" | "attendance" | "assessment" | "finance";
export type AcademicTermDependency = {
  _id: string; calendarId: string; termCode: string; dependencyType: AcademicTermDependencyType;
  dependencyId: string; status: "active" | "released"; createdBy: string; createdAt: string;
  releasedBy?: string; releasedAt?: string;
};
export function isTermDependencyList(value: unknown, calendarId: string, termCode: string): value is AcademicTermDependency[];
export function hasDuplicateTermDependencyIds(existing: Set<string>, incoming: AcademicTermDependency[]): boolean;
export function isTermDependencyMutationResult(value: unknown, calendarId: string, termCode: string, expected: Record<string, unknown>): boolean;
export function isTermDependencyReleaseResult(value: unknown, dependencyId: string): boolean;
