export type RoleWorkspaceView = "academicAdmin" | "universityManagement" | "platformOperations";
export type RoleWorkspaceRoute = "calendar" | "calendarPolicies" | "organizations" | "academicStructure" | "admissions" | "courses" | "enrolment" | "gradebook" | "records" | "timetableAttendance" | "reporting" | "quality" | "research" | "students" | "staff" | "finance" | "facilities" | "communications" | "mac" | "macEnvironment" | "policies" | "audit" | "mad" | "identityAccess" | "tenantLifecycle" | "tenant" | "integrations" | "hosting" | "aiGateway" | "agents" | "marketplace" | "partners" | "billing";
export const ROLE_WORKSPACES: Readonly<Record<RoleWorkspaceView, {
  id: string; title: string; description: string;
  groups: readonly { id: string; title: string; description: string;
    items: readonly { id: RoleWorkspaceRoute; label: string; description: string; status: "connected" | "console" | "workspace" }[];
  }[];
}>>;
export function getRoleWorkspaceRoutes(view: RoleWorkspaceView): RoleWorkspaceRoute[];
export type RoleWorkspaceCapabilityFilter = "all" | "connected" | "console" | "workspace";
export function filterRoleWorkspaceGroups(groups: readonly { id: string; title: string; description: string; items: readonly { id: RoleWorkspaceRoute; label: string; description: string; status: "connected" | "console" | "workspace" }[] }[], query?: string, status?: RoleWorkspaceCapabilityFilter | string): { id: string; title: string; description: string; items: { id: RoleWorkspaceRoute; label: string; description: string; status: "connected" | "console" | "workspace" }[] }[];
