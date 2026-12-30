export function inspectModuleCatalog(modules) {
  const records = Array.isArray(modules) ? modules : [];
  const ids = records.map(record => typeof record?.id === "string" ? record.id : "");
  const seen = new Set();
  const duplicateIds = [];
  for (const id of ids) {
    if (!id) continue;
    if (seen.has(id) && !duplicateIds.includes(id)) duplicateIds.push(id);
    seen.add(id);
  }

  const knownIds = new Set(ids.filter(Boolean));
  const danglingDependencies = [];
  const selfDependencies = [];
  const invalidStatuses = [];
  const missingAcceptance = [];
  let dependencyCount = 0;

  for (const record of records) {
    const id = typeof record?.id === "string" ? record.id : "(missing id)";
    const dependencies = Array.isArray(record?.dependencies) ? record.dependencies : [];
    dependencyCount += dependencies.length;
    for (const dependency of dependencies) {
      if (typeof dependency !== "string" || !knownIds.has(dependency)) {
        danglingDependencies.push({ moduleId: id, dependency });
      } else if (dependency === record.id) {
        selfDependencies.push(id);
      }
    }
    if (record?.status !== "In progress" && record?.status !== "Planned") {
      invalidStatuses.push({ moduleId: id, status: record?.status ?? null });
    }
    if (typeof record?.acceptance !== "string" || record.acceptance.trim().length === 0) {
      missingAcceptance.push(id);
    }
  }

  const uniqueIds = knownIds.size;
  const valid = records.length > 0 &&
    duplicateIds.length === 0 &&
    danglingDependencies.length === 0 &&
    selfDependencies.length === 0 &&
    invalidStatuses.length === 0 &&
    missingAcceptance.length === 0 &&
    ids.every(Boolean);

  return {
    total: records.length,
    uniqueIds,
    dependencyCount,
    duplicateIds,
    danglingDependencies,
    selfDependencies,
    invalidStatuses,
    missingAcceptance,
    valid,
  };
}
