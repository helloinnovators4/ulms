export type TenantScopedFilter = Record<string, unknown>;

/**
 * Adds the authenticated tenant predicate to a Mongo-style filter.
 * This helper is not a database authorization boundary until every tenant
 * repository uses it and callers cannot access the raw collection.
 */
export function withTenantScope<T extends TenantScopedFilter>(
  tenantId: string,
  filter: T = {} as T,
): T & { tenantId: string } {
  if (typeof tenantId !== 'string' || tenantId.trim().length === 0) {
    throw new Error('A non-empty authenticated tenantId is required');
  }

  const normalizedTenantId = tenantId.trim();
  if (
    filter.tenantId !== undefined &&
    filter.tenantId !== normalizedTenantId
  ) {
    throw new Error('Filter tenantId conflicts with authenticated tenant scope');
  }

  return { ...filter, tenantId: normalizedTenantId };
}
