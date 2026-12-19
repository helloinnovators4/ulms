import {
  ForbiddenException, Injectable, Scope, ServiceUnavailableException
} from '@nestjs/common';
import { AuthorizationService as PlatformAuthorizationService } from '../security/authorization.service';
import type { AuthorizationDecisionInput, PolicyScalar } from '../security/authorization.types';
import { AuditEventService } from '../security/audit-event.service';
import { TenantContextService } from '../tenancy/tenant-context.service';
import type { AccessCondition, AccessPolicy, AccessResource } from './access.types';

function safePathValue(path: string, root: Readonly<Record<string, unknown>>): unknown {
  if (typeof path !== 'string' || !path.trim()) return undefined;
  let value: unknown = root;
  for (const part of path.split('.')) {
    if (!part || part === '__proto__' || part === 'prototype' || part === 'constructor' ||
      !value || typeof value !== 'object' || !Object.prototype.hasOwnProperty.call(value, part)) return undefined;
    value = (value as Record<string, unknown>)[part];
  }
  return value;
}

function conditionMatches(condition: AccessCondition, root: Readonly<Record<string, unknown>>): boolean {
  const actual = safePathValue(condition.path, root);
  switch (condition.operator) {
    case 'exists': return condition.value === false ? actual === undefined : actual !== undefined;
    case 'equals': return Object.is(actual, condition.value);
    case 'notEquals': return !Object.is(actual, condition.value);
    case 'equalsPath': return typeof condition.otherPath === 'string' &&
      Object.is(actual, safePathValue(condition.otherPath, root));
    case 'in': return Array.isArray(condition.value) && condition.value.some(item => Object.is(item, actual));
    case 'contains':
      return typeof actual === 'string' && typeof condition.value === 'string'
        ? actual.includes(condition.value)
        : Array.isArray(actual) && actual.some(item => Object.is(item, condition.value));
    default: return false;
  }
}

function toPolicyScalar(value: unknown): PolicyScalar | PolicyScalar[] {
  if (value === null || typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') return value;
  if (Array.isArray(value) && value.every(item => item === null || typeof item === 'string' ||
    typeof item === 'number' || typeof item === 'boolean')) return value as PolicyScalar[];
  throw new ForbiddenException('Unsupported authorization attribute value');
}

@Injectable({ scope: Scope.REQUEST })
export class AuthorizationService {
  constructor(
    private readonly platformAuthorization: PlatformAuthorizationService,
    private readonly tenantContext: TenantContextService,
    private readonly audit: AuditEventService
  ) {}

  async assertCurrentAllowed(resource: AccessResource, action: string, policy?: AccessPolicy): Promise<void> {
    const context = this.tenantContext.require();
    const resourceType = typeof resource?.type === 'string' ? resource.type.trim() : '';
    const resourceId = typeof resource?.id === 'string' && resource.id.trim() ? resource.id.trim() : '*';
    const deny = async (outcome: 'DENIED' | 'FAILURE', message: string): Promise<never> => {
      await this.audit.append({
        action: action?.trim() || 'authorization.invalid',
        resourceType: resourceType || 'unknown',
        resourceId,
        outcome
      });
      if (outcome === 'FAILURE') throw new ServiceUnavailableException(message);
      throw new ForbiddenException(message);
    };

    if (!resourceType || typeof action !== 'string' || !action.trim() ||
      resource?.tenantId !== context.tenantId) {
      return deny('DENIED', 'The requested resource is outside the verified tenant context');
    }
    if (policy?.requiredPermissions && !policy.requiredPermissions.includes(action)) {
      return deny('DENIED', 'The action is not included in the required permission set');
    }
    if (policy?.anyRoles?.length && !policy.anyRoles.some(role => context.roleIds.includes(role))) {
      return deny('DENIED', 'The current membership does not have a required role');
    }
    // The request context does not yet expose a verified MFA claim; fail closed if a domain policy requires it.
    if (policy?.requireMfa) return deny('DENIED', 'A verified MFA context is required for this action');

    const attributes: Record<string, PolicyScalar | PolicyScalar[]> = {};
    try {
      for (const [key, value] of Object.entries(resource.attributes ?? {})) {
        if (!key || key === '__proto__' || key === 'constructor' || key === 'prototype') {
          return deny('DENIED', 'The resource contains an invalid authorization attribute');
        }
        attributes[key] = toPolicyScalar(value);
      }
      if (resource.ownerId) attributes.ownerId = resource.ownerId;
    } catch {
      return deny('DENIED', 'The resource contains an unsupported authorization attribute');
    }

    const evaluationRoot = Object.freeze({
      resource: Object.freeze({ ...resource, id: resourceId, attributes: Object.freeze(attributes) }),
      subject: Object.freeze({ actorId: context.actorId, membershipId: context.membershipId, roleIds: context.roleIds }),
      context: Object.freeze({ tenantId: context.tenantId })
    });
    if (policy?.conditions?.some(condition => !conditionMatches(condition, evaluationRoot))) {
      return deny('DENIED', 'A resource attribute condition was not satisfied');
    }

    const input: AuthorizationDecisionInput = {
      subject: { actorId: context.actorId, membershipId: context.membershipId, roleIds: [...context.roleIds] },
      resource: { tenantId: context.tenantId, type: resourceType, id: resourceId, attributes },
      context: { tenantId: context.tenantId },
      action: action.trim()
    };
    const decision = await this.platformAuthorization.evaluate(input);
    await this.audit.append({
      action: action.trim(),
      resourceType,
      resourceId,
      outcome: decision.outcome
    });
    if (decision.outcome === 'FAILURE') {
      throw new ServiceUnavailableException('Authorization policy evaluation failed');
    }
    if (!decision.allowed) throw new ForbiddenException('The current tenant policy denies this action');
  }
}
