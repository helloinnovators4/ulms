export interface OrganizationParentRecord {
  _id: string; type: "campus" | "faculty" | "school" | "department";
  status: "active" | "archived"; parentId: string | null; code: string;
}
export interface OrganizationCreateInput {
  code: string; name: string; type: string; parentId?: string | null;
}
export interface NormalizedOrganizationCreatePayload {
  code: string; name: string; type: "campus" | "faculty" | "school" | "department";
  parentId: string | null;
}
export function normalizeOrganizationName(value: unknown): string;
export function buildOrganizationCreatePayload(input: OrganizationCreateInput, activeOrganizations: OrganizationParentRecord[]): NormalizedOrganizationCreatePayload;
