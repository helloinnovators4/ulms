import { types as utilTypes } from 'node:util';

export type PlatformConfigScope = 'platform' | 'tenant';
export type JsonConfigValue = null | boolean | number | string | readonly JsonConfigValue[] | { readonly [key: string]: JsonConfigValue };

export interface PlatformConfigRecord {
  readonly key: string;
  readonly scope: PlatformConfigScope;
  readonly value: JsonConfigValue;
  readonly version: number;
}

const KEY_PATTERN = /^[a-z][a-z0-9]*(?:[.-][a-z0-9]+)*$/;
const FORBIDDEN_KEYS = new Set(['__proto__', 'prototype', 'constructor']);
const SECRET_KEY_PATTERN = /(secret|password|passwd|token|private.?key|credential)/i;
const RECORD_KEYS = new Set(['key', 'scope', 'value', 'version']);
const MAX_DEPTH = 16;
const MAX_NODES = 2000;
const MAX_STRING_LENGTH = 16_384;
const MAX_CONFIG_REVISION = 2_147_483_647;

function ownDataSnapshot(value: unknown, allowedKeys?: ReadonlySet<string>): Record<string, unknown> | null {
  try {
    if (typeof value !== 'object' || value === null || Array.isArray(value) || utilTypes.isProxy(value)) return null;
    const prototype = Object.getPrototypeOf(value);
    if (prototype !== Object.prototype && prototype !== null) return null;
    const descriptors = Object.getOwnPropertyDescriptors(value);
    const keys = Reflect.ownKeys(descriptors);
    if (keys.some(key => typeof key !== 'string' || (allowedKeys && !allowedKeys.has(key)))) return null;
    const result: Record<string, unknown> = Object.create(null) as Record<string, unknown>;
    for (const key of keys as string[]) {
      const descriptor = descriptors[key];
      if (!descriptor.enumerable || !Object.prototype.hasOwnProperty.call(descriptor, 'value')) return null;
      result[key] = descriptor.value;
    }
    return result;
  } catch {
    return null;
  }
}

function copyJsonValue(value: unknown, depth: number, budget: { nodes: number }): JsonConfigValue {
  budget.nodes += 1;
  if (budget.nodes > MAX_NODES) throw new Error('Configuration value exceeds the maximum node count.');
  if (depth > MAX_DEPTH) throw new Error('Configuration value exceeds the maximum nesting depth.');
  if (value === null || typeof value === 'boolean') return value;
  if (typeof value === 'string') {
    if (value.length > MAX_STRING_LENGTH) throw new Error('Configuration string exceeds the maximum length.');
    return value;
  }
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) throw new Error('Configuration numbers must be finite.');
    return value;
  }
  if (Array.isArray(value)) {
    if (utilTypes.isProxy(value)) throw new Error('Configuration arrays must be plain data arrays.');
    try {
      const descriptors = Object.getOwnPropertyDescriptors(value);
      const keys = Reflect.ownKeys(descriptors);
      if (keys.some(key => key !== 'length' && (typeof key !== 'string' || !/^\d+$/.test(key)))) {
        throw new Error('Configuration arrays must contain only indexed data values.');
      }
      const result: JsonConfigValue[] = [];
      const length = Object.getOwnPropertyDescriptor(value, 'length')?.value;
      if (!Number.isSafeInteger(length) || length < 0 || length > MAX_NODES) {
        throw new Error('Configuration value exceeds the maximum node count.');
      }
      for (let index = 0; index < length; index += 1) {
        const descriptor = descriptors[String(index)];
        if (!descriptor || !descriptor.enumerable || !Object.prototype.hasOwnProperty.call(descriptor, 'value')) {
          throw new Error('Configuration arrays must be dense own data arrays.');
        }
        result.push(copyJsonValue(descriptor.value, depth + 1, budget));
      }
      return Object.freeze(result);
    } catch (error) {
      if (error instanceof Error && error.message.startsWith('Configuration ')) throw error;
      throw new Error('Configuration arrays must be plain data arrays.');
    }
  }
  const snapshot = ownDataSnapshot(value);
  if (!snapshot) throw new Error('Configuration values must contain only plain JSON-compatible data properties.');
  const result: Record<string, JsonConfigValue> = {};
  for (const [key, child] of Object.entries(snapshot)) {
    if (FORBIDDEN_KEYS.has(key)) throw new Error('Configuration contains a forbidden object key.');
    if (SECRET_KEY_PATTERN.test(key)) throw new Error('Secrets and credentials must use the approved secret manager, not the configuration registry.');
    result[key] = copyJsonValue(child, depth + 1, budget);
  }
  return Object.freeze(result);
}

/** Validate a registry record before persistence; callers must still enforce authorization and tenant scope. */
export function normalizePlatformConfigRecord(input: unknown): PlatformConfigRecord {
  const snapshot = ownDataSnapshot(input, RECORD_KEYS);
  if (!snapshot) throw new Error('Configuration record must be a plain object containing only own data properties.');
  const { key, scope, value, version } = snapshot;
  if (typeof key !== 'string' || !KEY_PATTERN.test(key)) {
    throw new Error('Configuration key must be a lowercase namespaced identifier.');
  }
  if (scope !== 'platform' && scope !== 'tenant') {
    throw new Error('Configuration scope must be platform or tenant.');
  }
  if (!Number.isSafeInteger(version) || (version as number) < 1 || (version as number) > MAX_CONFIG_REVISION) {
    throw new Error('Configuration version must be a positive safe integer.');
  }
  if (value === undefined) throw new Error('Configuration value is required.');
  return Object.freeze({
    key,
    scope,
    value: copyJsonValue(value, 0, { nodes: 0 }),
    version: version as number,
  });
}
