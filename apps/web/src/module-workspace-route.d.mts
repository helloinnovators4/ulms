export type ModuleWorkspaceRoute =
  | "tenant" | "identityAccess" | "academicAdmin" | "learning" | "records"
  | "students" | "finance" | "library" | "communications" | "mac" | "mad"
  | "integrations" | "developer" | "devices" | "platformOperations" | "reporting" | "timetable" | "policies";

export function getModuleWorkspaceRoute(workstream: string, moduleId?: string): ModuleWorkspaceRoute | undefined;
export function getSupportedModuleWorkstreams(): string[];
