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

function isValidPolicyRule(rule: unknown): rule is AuthorizationPolicyRule {
  if (!rule || typeof rule !== 'object' || Array.isArray(rule)) return false;
  const candidate = rule as Record<string, unknown>;
  if (typeof candidate.id !== 'string' || !candidate.id.trim() || candidate.id.length > 128 ||
    (candidate.effect !== 'ALLOW' && candidate.effect !== 'DENY') ||
    typeof candidate.action !== 'string' || !candidate.action.trim() || candidate.action.length > 128 ||
    typeof candidate.resourceType !== 'string' || !candidate.resourceType.trim() || candidate.resourceType.length > 128) return false;
  if (candidate.roleIds !== undefined &&
    (!Array.isArray(candidate.roleIds) || candidate.roleIds.length > 100 ||
      candidate.roleIds.some((role) => typeof role !== 'string' || !role.trim() || role.length > 128) ||
      new Set(candidate.roleIds).size !== candidate.roleIds.length)) return false;
  if (candidate.conditions !== undefined) {
    if (!candidate.conditions || typeof candidate.conditions !== 'object' || Array.isArray(candidate.conditions) ||
      Object.keys(candidate.conditions).length > 50) return false;
    for (const [path, rawCondition] of Object.entries(candidate.conditions)) {
      if (!path.trim() || path.length > 256 || !rawCondition || typeof rawCondition !== 'object' ||
        Array.isArray(rawCondition)) return false;
      const condition = rawCondition as Record<string, unknown>;
      const keys = Object.keys(condition);
      if (keys.length === 0 || keys.some((key) => !['equals', 'oneOf', 'exists'].includes(key))) return false;
      if ('equals' in condition && !isPolicyScalar(condition.equals)) return false;
      if ('oneOf' in condition && (!Array.isArray(condition.oneOf) || condition.oneOf.length < 1 ||
        condition.oneOf.length > 100 || condition.oneOf.some((value) => !isPolicyScalar(value)))) return false;
      if ('exists' in condition && typeof condition.exists !== 'boolean') return false;
    }
  }
  return true;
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
      if (!Array.isArray(rules)) {
        this.logger.error('Authorization policy provider returned an invalid result; request denied');
        return { allowed: false, outcome: 'FAILURE' };
      }
      if (rules.some((rule) => !isValidPolicyRule(rule))) {
        this.logger.error('Authorization policy provider returned a malformed rule; request denied');
        return { allowed: false, outcome: 'FAILURE' };
      }
      const matching = rules.filter((rule) => matchesRule(rule, input));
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
