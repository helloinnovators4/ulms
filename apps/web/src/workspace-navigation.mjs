export function filterWorkspaceGroups(groups, query = "") {
  const normalizedQuery = typeof query === "string" ? query.trim().toLocaleLowerCase() : "";
  if (!normalizedQuery) return groups.map(group => ({ ...group, items: [...group.items] }));

  return groups
    .map(group => ({
      ...group,
      items: group.items.filter(item =>
        (group.title + " " + item.label + " " + item.id + " " + (item.description ?? "")).toLocaleLowerCase().includes(normalizedQuery)
      ),
    }))
    .filter(group => group.items.length > 0);
}
