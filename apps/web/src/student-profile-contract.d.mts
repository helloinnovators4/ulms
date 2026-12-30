export type StudentProfileStatus = "PENDING" | "ACTIVE" | "SUSPENDED" | "WITHDRAWN";
export type StudentProfileCommand = { studentId: string; legalGivenName: string; legalFamilyName: string; preferredName?: string | null; email?: string | null; phone?: string | null; dateOfBirth?: string | null; requestId: string; expectedVersion?: number };
export type StudentProfileRecord = { id: string; tenantId: string; studentId: string; version: number; status: StudentProfileStatus; legalGivenName: string; legalFamilyName: string; preferredName: string | null; email: string | null; phone: string | null; dateOfBirth: string | null; updatedAt: string };
export function validateStudentProfileCommand(value: unknown, context: { tenantId: string; actorId: string }): Readonly<StudentProfileCommand & { tenantId: string; actorId: string }>;
export function validateStudentProfileRecord(value: unknown, expected?: { tenantId?: string; studentId?: string }): Readonly<StudentProfileRecord>;
