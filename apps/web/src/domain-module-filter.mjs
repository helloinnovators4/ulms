export function filterDomainModules(modules = [], query = "", status = "all") {
  const normalized = typeof query === "string" ? query.trim().toLocaleLowerCase() : "";
  const allowedStatus = status === "In progress" || status === "Planned" ? status : "all";
  return modules.filter(item => {
    if (allowedStatus !== "all" && item.status !== allowedStatus) return false;
    if (!normalized) return true;
    const searchable = [item.id, item.name, item.workstream, item.acceptance, ...(Array.isArray(item.dependencies) ? item.dependencies : [])].join(" ").toLocaleLowerCase();
    return searchable.includes(normalized);
  });
}
