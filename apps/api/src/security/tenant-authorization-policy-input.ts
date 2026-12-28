import type { TenantAuthorizationPolicyInput } from './platform-authorization-policy.service';
import type { PolicyScalar } from './authorization.types';

const POLICY_KEYS = ['tenantId','id','effect','action','resourceType','roleIds','conditions','status','validFrom','validUntil'] as const;
const CONDITION_KEYS = ['equals','oneOf','exists'] as const;
const FORBIDDEN_SEGMENTS = new Set(['__proto__','prototype','constructor']);

function ownDataRecord(value: unknown, allowed: readonly string[]): Record<string, unknown> | null {
  try {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
    const prototype = Object.getPrototypeOf(value);
    if (prototype !== Object.prototype && prototype !== null) return null;
    const keys = Reflect.ownKeys(value);
    if (keys.some(key => typeof key !== 'string' || !allowed.includes(key))) return null;
    const result: Record<string, unknown> = Object.create(null) as Record<string, unknown>;
    for (const key of keys as string[]) {
      const descriptor = Object.getOwnPropertyDescriptor(value, key);
      if (!descriptor || descriptor.enumerable !== true ||
        !Object.prototype.hasOwnProperty.call(descriptor, 'value')) return null;
      result[key] = descriptor.value;
    }
    return result;
  } catch {
    return null;
  }
}

function denseArray(value: unknown, maximum: number): unknown[] | null {
  try {
    if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype || value.length > maximum) return null;
    const keys = Reflect.ownKeys(value);
    if (keys.length !== value.length + 1 ||
      keys.some(key => key !== 'length' && (typeof key !== 'string' || !/^(0|[1-9]\d*)$/.test(key)))) return null;
    const result: unknown[] = [];
    for (let index = 0; index < value.length; index++) {
      const descriptor = Object.getOwnPropertyDescriptor(value, String(index));
      if (!descriptor || descriptor.enumerable !== true ||
        !Object.prototype.hasOwnProperty.call(descriptor, 'value')) return null;
      result.push(descriptor.value);
    }
    return result;
  } catch {
    return null;
  }
}

function validScalar(value: unknown): value is PolicyScalar {
  return value === null || typeof value === 'string' || typeof value === 'boolean' ||
    (typeof value === 'number' && Number.isFinite(value));
}

function safeDate(value: unknown): Date | null {
  try {
    if (!value || typeof value !== 'object' || Object.getPrototypeOf(value) !== Date.prototype ||
      Reflect.ownKeys(value).length !== 0) return null;
    const timestamp = Date.prototype.getTime.call(value);
    return Number.isFinite(timestamp) ? new Date(timestamp) : null;
  } catch {
    return null;
  }
}

/** Copies an untrusted MAC policy into a bounded, allowlisted, accessor-free value. */
export function normalizeTenantAuthorizationPolicy(value: unknown): TenantAuthorizationPolicyInput | null {
  try {
    const source = ownDataRecord(value, POLICY_KEYS);
    if (!source ||
      typeof source.tenantId !== 'string' || !source.tenantId.trim() || source.tenantId.length > 128 ||
      typeof source.id !== 'string' || !source.id.trim() || source.id.length > 128 ||
      (source.effect !== 'ALLOW' && source.effect !== 'DENY') ||
      typeof source.action !== 'string' || !source.action.trim() || source.action.length > 128 ||
      typeof source.resourceType !== 'string' || !source.resourceType.trim() || source.resourceType.length > 128 ||
      (source.status !== 'ACTIVE' && source.status !== 'DISABLED')) return null;

    const validFrom = safeDate(source.validFrom);
    const validUntil = safeDate(source.validUntil);
    if (!validFrom || !validUntil || validUntil <= validFrom) return null;

    let roleIds: string[] | undefined;
    if (source.roleIds !== undefined) {
      const entries = denseArray(source.roleIds, 100);
      if (!entries || entries.some(role => typeof role !== 'string' || !role.trim() || role.length > 128) ||
        new Set(entries).size !== entries.length) return null;
      roleIds = entries as string[];
    }

    let conditions: Record<string, { equals?: PolicyScalar; oneOf?: PolicyScalar[]; exists?: boolean }> | undefined;
    if (source.conditions !== undefined) {
      const rawConditions = ownDataRecord(source.conditions, Reflect.ownKeys(source.conditions as object).filter(key => typeof key === 'string') as string[]);
      if (!rawConditions || Object.keys(rawConditions).length > 50) return null;
      const normalizedConditions: NonNullable<typeof conditions> = Object.create(null) as NonNullable<typeof conditions>;
      for (const [path, rawCondition] of Object.entries(rawConditions)) {
        const segments = path.split('.');
        if (!path.trim() || path.length > 256 || segments.length < 2 ||
          !['subject','resource','context'].includes(segments[0]) ||
          segments.some(segment => !/^[A-Za-z0-9_-]{1,64}$/.test(segment) || FORBIDDEN_SEGMENTS.has(segment))) return null;
        const condition = ownDataRecord(rawCondition, CONDITION_KEYS);
        if (!condition || Object.keys(condition).length === 0) return null;
        const normalized: { equals?: PolicyScalar; oneOf?: PolicyScalar[]; exists?: boolean } = {};
        if (Object.prototype.hasOwnProperty.call(condition, 'equals')) {
          if (!validScalar(condition.equals)) return null;
          normalized.equals = condition.equals;
        }
        if (Object.prototype.hasOwnProperty.call(condition, 'oneOf')) {
          const values = denseArray(condition.oneOf, 100);
          if (!values || values.length === 0 || values.some(item => !validScalar(item))) return null;
          normalized.oneOf = Object.freeze(values as PolicyScalar[]) as unknown as PolicyScalar[];
        }
        if (Object.prototype.hasOwnProperty.call(condition, 'exists')) {
          if (typeof condition.exists !== 'boolean') return null;
          normalized.exists = condition.exists;
        }
        normalizedConditions[path] = Object.freeze(normalized);
      }
      conditions = Object.freeze(normalizedConditions);
    }

    const validFromTime = validFrom.getTime();
    const validUntilTime = validUntil.getTime();
    // Date objects remain internally mutable even when Object.freeze is applied.
    // Return fresh Date instances so callers can only mutate their own copies.
    return Object.freeze({
      tenantId: source.tenantId.trim(), id: source.id.trim(),
      effect: source.effect, action: source.action.trim(), resourceType: source.resourceType.trim(),
      ...(roleIds === undefined ? {} : { roleIds: Object.freeze(roleIds) as unknown as string[] }),
      ...(conditions === undefined ? {} : { conditions: Object.freeze(conditions) }),
      status: source.status,
      get validFrom() { return new Date(validFromTime); },
      get validUntil() { return new Date(validUntilTime); },
    });
  } catch {
    return null;
  }
}
