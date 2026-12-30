export type FacultyWorkspaceRoute = "learning" | "assessment" | "gradebook" | "calendar" | "organizations" | "courses" | "students" | "staff" | "records" | "communications";
export const FACULTY_WORKSPACE_GROUPS: readonly {
  id: string; title: string; description: string;
  items: readonly { id: FacultyWorkspaceRoute; label: string; description: string; status: "connected" | "partial" | "workspace" }[];
}[];
export function getFacultyWorkspaceRoutes(): FacultyWorkspaceRoute[];
export type FacultyCapabilityFilter = "all" | "connected" | "partial" | "workspace";
export function filterFacultyWorkspaceGroups(groups?: typeof FACULTY_WORKSPACE_GROUPS, query?: string, status?: FacultyCapabilityFilter | string): { id: string; title: string; description: string; items: { id: FacultyWorkspaceRoute; label: string; description: string; status: "connected" | "partial" | "workspace" }[] }[];
