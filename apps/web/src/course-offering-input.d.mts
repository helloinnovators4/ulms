export interface CourseInput { code: string; title: string; credits: string | number; description?: string; departmentId?: string | null }
export interface CoursePayload { code: string; title: string; credits: number; description: string; departmentId?: string; expectedUpdatedAt?: string }
export interface CourseOfferingInput { code: string; organizationId: string; maxEnrollment?: string | number | null; courseId?: string; calendarId?: string; termCode?: string }
export interface CourseOfferingPayload { code: string; organizationId: string; maxEnrollment: number | null; courseId?: string; calendarId?: string; termCode?: string; expectedUpdatedAt?: string }
export function buildCoursePayload(input: CourseInput, expectedUpdatedAt?: string): CoursePayload;
export function buildCourseOfferingPayload(input: CourseOfferingInput, expectedUpdatedAt?: string): CourseOfferingPayload;
