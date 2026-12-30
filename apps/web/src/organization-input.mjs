const ID = value => typeof value === "string" && /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/.test(value);

export function normalizeOrganizationName(value) {
  const name = typeof value === "string" ? value.trim() : "";
  if (name.length < 2 || name.length > 120) throw new TypeError("ORGANIZATION_NAME_INVALID");
  return name;
}

export function buildOrganizationCreatePayload(input, activeOrganizations) {
  const code = typeof input.code === "string" ? input.code.trim().toUpperCase() : "";
  const type = input.type;
  const parentId = typeof input.parentId === "string" && input.parentId.trim() ? input.parentId.trim() : null;
  const name = normalizeOrganizationName(input.name);

  if (!/^[A-Z0-9_-]{2,32}$/.test(code)) throw new TypeError("ORGANIZATION_CODE_INVALID");
  if (!["campus", "faculty", "school", "department"].includes(type)) throw new TypeError("ORGANIZATION_TYPE_INVALID");
  if (!Array.isArray(activeOrganizations)) throw new TypeError("ORGANIZATION_HIERARCHY_INVALID");

  const parent = parentId ? activeOrganizations.find(item => item && item._id === parentId && item.status === "active") : null;
  if (type === "campus" && parentId !== null) throw new TypeError("ORGANIZATION_PARENT_INVALID");
  if (type === "faculty" || type === "school") {
    if (!parent || parent.type !== "campus") throw new TypeError("ORGANIZATION_PARENT_INVALID");
  }
  if (type === "department") {
    if (!parent || !["faculty", "school"].includes(parent.type)) throw new TypeError("ORGANIZATION_PARENT_INVALID");
  }
  if (parentId !== null && !ID(parentId)) throw new TypeError("ORGANIZATION_PARENT_INVALID");

  const duplicateSiblingCode = activeOrganizations.some(item =>
    item && item.status === "active" && item.parentId === parentId &&
    typeof item.code === "string" && item.code.trim().toUpperCase() === code
  );
  if (duplicateSiblingCode) throw new TypeError("ORGANIZATION_CODE_DUPLICATE");

  return { code, name, type, parentId };
}
