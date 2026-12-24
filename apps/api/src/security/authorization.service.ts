import { Optional } from '@nestjs/common';
import { MongoDatabaseService } from '../database/mongo-database.service';
import { Injectable, Logger } from '@nestjs/common';
import {
  AuthorizationDecisionInput,
  AuthorizationPolicyRule,
  AttributeCondition,
} from './authorization.types';

/** The default provider returns no grants; approved institutional policy is required. */
@Injectable()
export class AuthorizationPolicySource {
  constructor(@Optional() private readonly database?: MongoDatabaseService) {}

  async getPolicies(input: AuthorizationDecisionInput): Promise<readonly AuthorizationPolicyRule[]> {
    if (!this.database) return [];
    return this.database.findAuthorizationPolicies(input);
  }
}

function readAttribute(input: AuthorizationDecisionInput, path: string): unknown {
  const [root, ...segments] = path.split('.');
  if (!['subject', 'resource', 'context'].includes(root) || segments.length === 0) return undefined;
  let value: unknown = input[root as 'subject' | 'resource' | 'context'];
  for (const segment of segments) {
    if (!segment || segment === '__proto__' || segment === 'prototype' || segment === 'constructor') return undefined;
    if (value === null || typeof value !== 'object' || !Object.prototype.hasOwnProperty.call(value, segment)) return undefined;
    value = (value as Record<string, unknown>)[segment];
  }
  return value;
}

function matchesCondition(actual: unknown, condition: AttributeCondition): boolean {
  if (!condition || typeof condition !== 'object') return false;
  const keys = Object.keys(condition);
  if (keys.length === 0 || keys.some((key) => !['equals', 'oneOf', 'exists'].includes(key))) return false;
  if (condition.exists !== undefined && (actual !== undefined) !== condition.exists) return false;
  if (condition.equals !== undefined && actual !== condition.equals) return false;
  if (condition.oneOf !== undefined) {
    if (!Array.isArray(condition.oneOf) || !condition.oneOf.some((value) => value === actual)) return false;
  }
  return true;
}

function isPolicyScalar(value: unknown): value is string | number | boolean | null {
  return value === null || typeof value === 'string' || typeof value === 'boolean' ||
    (typeof value === 'number' && Number.isFinite(value));
}

function snapshotPlainRecord(input: unknown, label: string, allowedKeys?: readonly string[]): Record<string, unknown> {
  if (input === null || typeof input !== 'object' || Array.isArray(input)) throw new Error(`${label} must be a plain record`);
  const prototype = Object.getPrototypeOf(input);
  if (prototype !== Object.prototype && prototype !== null) throw new Error(`${label} must be a plain record`);
  const allowed = allowedKeys ? new Set(allowedKeys) : undefined;
  const snapshot: Record<string, unknown> = Object.create(null);
  for (const key of Reflect.ownKeys(input)) {
    if (typeof key !== 'string' || (allowed && !allowed.has(key))) throw new Error(`${label} contains an unsupported property`);
    const descriptor = Object.getOwnPropertyDescriptor(input, key);
    if (!descriptor || !descriptor.enumerable || !Object.prototype.hasOwnProperty.call(descriptor, 'value')) {
      throw new Error(`${label} must contain enumerable data properties only`);
    }
    snapshot[key] = descriptor.value;
  }
  return snapshot;
}

function snapshotDenseArray(input: unknown, label: string, maximum: number): unknown[] {
  if (!Array.isArray(input) || Object.getPrototypeOf(input) !== Array.prototype) throw new Error(`${label} must be a plain array`);
  const lengthDescriptor = Object.getOwnPropertyDescriptor(input, 'length');
  if (!lengthDescriptor || !Object.prototype.hasOwnProperty.call(lengthDescriptor, 'value') ||
    !Number.isInteger(lengthDescriptor.value) || lengthDescriptor.value < 0 || lengthDescriptor.value > maximum) {
    throw new Error(`${label} has an invalid length`);
  }
  const length = lengthDescriptor.value as number;
  const keys = Reflect.ownKeys(input);
  if (keys.length !== length + 1 || keys.some((key) => typeof key !== 'string' ||
    (key !== 'length' && (!/^(0|[1-9]\\d*)$/.test(key) || Number(key) >= length)))) {
    throw new Error(`${label} must be dense and contain no extra properties`);
  }
  const values: unknown[] = [];
  for (let index = 0; index < length; index += 1) {
    const descriptor = Object.getOwnPropertyDescriptor(input, String(index));
    if (!descriptor || !descriptor.enumerable || !Object.prototype.hasOwnProperty.call(descriptor, 'value')) {
      throw new Error(`${label} must contain data elements only`);
    }
    values.push(descriptor.value);
  }
  return values;
}

function isPolicyScalar(value: unknown): value is string | number | boolean | null {
  return value === null || typeof value === 'string' || typeof value === 'boolean' ||
    (typeof value === 'number' && Number.isFinite(value));
}

/** Snapshot untrusted persisted policy documents without invoking getters or retaining caller-owned objects. */
function snapshotPolicyRule(input: unknown): AuthorizationPolicyRule {
  const candidate = snapshotPlainRecord(input, 'Policy rule', ['id', 'effect', 'action', 'resourceType', 'roleIds', 'conditions']);
  if (typeof candidate.id !== 'string' || !candidate.id.trim() || candidate.id.length > 128 ||
    (candidate.effect !== 'ALLOW' && candidate.effect !== 'DENY') ||
    typeof candidate.action !== 'string' || !candidate.action.trim() || candidate.action.length > 128 ||
    typeof candidate.resourceType !== 'string' || !candidate.resourceType.trim() || candidate.resourceType.length > 128) {
    throw new Error('Policy rule has invalid required fields');
  }

  let roleIds: string[] | undefined;
  if (candidate.roleIds !== undefined) {
    const roles = snapshotDenseArray(candidate.roleIds, 'Policy role identifiers', 100);
    if (roles.some((role) => typeof role !== 'string' || !role.trim() || role.length > 128) ||
      new Set(roles).size !== roles.length) throw new Error('Policy role identifiers are invalid');
    roleIds = roles as string[];
  }

  let conditions: Record<string, AttributeCondition> | undefined;
  if (candidate.conditions !== undefined) {
    const rawConditions = snapshotPlainRecord(candidate.conditions, 'Policy conditions');
    if (Object.keys(rawConditions).length > 50) throw new Error('Policy contains too many conditions');
    conditions = Object.create(null) as Record<string, AttributeCondition>;
    for (const [path, rawCondition] of Object.entries(rawConditions)) {
      if (!path.trim() || path.length > 256) throw new Error('Policy condition path is invalid');
      const condition = snapshotPlainRecord(rawCondition, 'Policy condition', ['equals', 'oneOf', 'exists']);
      const keys = Object.keys(condition);
      if (keys.length === 0) throw new Error('Policy condition is empty');
      if ('equals' in condition && !isPolicyScalar(condition.equals)) throw new Error('Policy equals condition is invalid');
      if ('oneOf' in condition) {
        const values = snapshotDenseArray(condition.oneOf, 'Policy oneOf values', 100);
        if (values.length < 1 || values.some((value) => !isPolicyScalar(value))) throw new Error('Policy oneOf condition is invalid');
        condition.oneOf = values;
      }
      if ('exists' in condition && typeof condition.exists !== 'boolean') throw new Error('Policy exists condition is invalid');
      conditions[path] = condition as unknown as AttributeCondition;
    }
  }

  return {
    id: candidate.id,
    effect: candidate.effect,
    action: candidate.action,
    resourceType: candidate.resourceType,
    ...(roleIds ? { roleIds } : {}),
    ...(conditions ? { conditions } : {}),
  };
}

function matchesRule(rule: AuthorizationPolicyRule, input: AuthorizationDecisionInput): boolean {
  if (!rule || typeof rule.id !== 'string' || !rule.id.trim() ||
    (rule.effect !== 'ALLOW' && rule.effect !== 'DENY') ||
    rule.action !== input.action || rule.resourceType !== input.resource.type) return false;
  if (rule.roleIds !== undefined &&
    (!Array.isArray(rule.roleIds) || !rule.roleIds.some((role) => input.subject.roleIds.includes(role)))) return false;
  if (rule.conditions !== undefined) {
    if (!rule.conditions || typeof rule.conditions !== 'object' || Array.isArray(rule.conditions)) return false;
    for (const [path, condition] of Object.entries(rule.conditions)) {
      if (!matchesCondition(readAttribute(input, path), condition)) return false;
    }
  }
  return true;
}

@Injectable()
export class AuthorizationService {
  private readonly logger = new Logger(AuthorizationService.name);
  constructor(private readonly policies: AuthorizationPolicySource) {}

  async evaluate(input: AuthorizationDecisionInput): Promise<{
    allowed: boolean;
    outcome: 'SUCCESS' | 'DENIED' | 'FAILURE';
  }> {
    if (!input || !input.subject?.actorId || !input.subject.membershipId ||
      !Array.isArray(input.subject.roleIds) || !input.context?.tenantId ||
      !input.resource?.tenantId || input.context.tenantId !== input.resource.tenantId ||
      !input.action?.trim() || !input.resource.type?.trim() || !input.resource.id?.trim()) {
      return { allowed: false, outcome: 'DENIED' };
    }
    try {
      const rules = await this.policies.getPolicies(input);
      const rawRules = snapshotDenseArray(rules, 'Authorization policy result', 500);
      const safeRules = rawRules.map((rule) => snapshotPolicyRule(rule));
      const matching = safeRules.filter((rule) => matchesRule(rule, input));
      if (matching.some((rule) => rule.effect === 'DENY')) return { allowed: false, outcome: 'DENIED' };
      return matching.some((rule) => rule.effect === 'ALLOW')
        ? { allowed: true, outcome: 'SUCCESS' }
        : { allowed: false, outcome: 'DENIED' };
    } catch (error) {
      this.logger.error('Authorization policy evaluation failed; request denied', error instanceof Error ? error.stack : undefined);
      return { allowed: false, outcome: 'FAILURE' };
    }
  }

  async isAllowed(input: AuthorizationDecisionInput): Promise<boolean> {
    return (await this.evaluate(input)).allowed;
  }
}
