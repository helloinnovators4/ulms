export const INSTITUTIONAL_RESOURCE_TYPES: readonly [
  "student", "enrollment", "staff", "course_offering",
  "academic_program", "organization", "department", "faculty"
];
export type InstitutionalResourceType = typeof INSTITUTIONAL_RESOURCE_TYPES[number];
export interface InstitutionalResourceRecord {
  _id: string;
  tenantId: string;
  resourceType: InstitutionalResourceType;
  resourceId: string;
  displayName: string;
  parentResourceType?: InstitutionalResourceType;
  parentResourceId?: string;
  status: "active" | "archived";
  createdAt: string;
  updatedAt: string;
}
export interface InstitutionalResourceList {
  items: InstitutionalResourceRecord[];
  limit: number;
}
export interface InstitutionalResourcePayload {
  resourceType: InstitutionalResourceType;
  resourceId: string;
  displayName: string;
  parentResourceType?: InstitutionalResourceType;
  parentResourceId?: string;
  studentResourceId?: string;
}
export function isInstitutionalResource(value: unknown): value is InstitutionalResourceRecord;
export function isInstitutionalResourceList(value: unknown): value is InstitutionalResourceList;
export function buildInstitutionalResourcePayload(input: unknown): InstitutionalResourcePayload;
export function isInstitutionalResourceMutationResult(value: unknown, expected: object): value is InstitutionalResourceRecord;
export function isInstitutionalResourceArchiveResult(value: unknown, resourceType: InstitutionalResourceType, resourceId: string): boolean;
