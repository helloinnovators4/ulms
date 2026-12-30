import type { ModuleRecord } from "./module-catalog-data.js";
export type DomainModuleStatusFilter = "all" | ModuleRecord["status"];
export function filterDomainModules<T extends ModuleRecord>(modules: readonly T[], query?: string, status?: DomainModuleStatusFilter | string): T[];
