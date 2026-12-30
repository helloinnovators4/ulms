export type ModuleCatalogIntegrityInput = {
  id: string;
  dependencies: readonly string[];
  status: string;
  acceptance: string;
};

export type ModuleCatalogIntegrityReport = {
  total: number;
  uniqueIds: number;
  dependencyCount: number;
  duplicateIds: string[];
  danglingDependencies: Array<{ moduleId: string; dependency: unknown }>;
  selfDependencies: string[];
  invalidStatuses: Array<{ moduleId: string; status: unknown }>;
  missingAcceptance: string[];
  valid: boolean;
};

export function inspectModuleCatalog(
  modules: readonly ModuleCatalogIntegrityInput[]
): ModuleCatalogIntegrityReport;
