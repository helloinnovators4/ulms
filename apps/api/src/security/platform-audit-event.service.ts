import { BadRequestException, Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { MongoDatabaseService } from '../database/mongo-database.service';
import { AuthenticationFailureCode, MembershipSelectionFailureCode, PlatformAdminOperation, PlatformAdminTargetType, PlatformAuditEvent, isPlatformAdminTargetValid } from './platform-audit-event.types';
import { createPlatformAuditIntegrityHash } from './platform-audit-event-integrity';

const AUTHENTICATION_FAILURE_CODES: readonly AuthenticationFailureCode[] = [
  'MISSING_BEARER_TOKEN', 'MALFORMED_AUTHORIZATION_HEADER', 'INVALID_OR_EXPIRED_TOKEN',
];
const PLATFORM_ADMIN_OPERATIONS: readonly PlatformAdminOperation[] = [
  'tenant.provision', 'tenant.suspend', 'tenant.reactivate', 'tenant.configuration.update',
  'platform.policy.update', 'platform.configuration.update', 'identity.role.assign', 'identity.role.revoke', 'audit.read', 'audit.export',
  'platform.demo_data.read', 'platform.grant.read',
];
const PLATFORM_ADMIN_TARGETS: readonly PlatformAdminTargetType[] = ['tenant', 'platform_policy', 'platform_configuration', 'identity', 'audit', 'demo_dataset'];
const MEMBERSHIP_FAILURE_CODES: readonly MembershipSelectionFailureCode[] = [
  'REQUEST_INVALID', 'NO_ACTIVE_MEMBERSHIP', 'AMBIGUOUS_OR_INVALID_MEMBERSHIP', 'MEMBERSHIP_LOOKUP_UNAVAILABLE',
];
type PlatformAuditEventInput = PlatformAuditEvent extends infer T
  ? T extends PlatformAuditEvent ? Omit<T, 'schemaVersion' | 'eventId' | 'occurredAt' | 'integrityHash'> : never
  : never;

@Injectable()
export class PlatformAuditEventService {
  constructor(private readonly database: MongoDatabaseService) {}

  async recordAuthenticationSuccess(actorId: string, requestId?: string): Promise<void> {
    const actor = this.bounded(actorId, 'actor identifier', 256);
    await this.append({ action: 'authentication.succeeded', outcome: 'SUCCESS', actorId: actor,
      ...(requestId === undefined ? {} : { requestId: this.bounded(requestId, 'request identifier', 128) }) });
  }

  async recordAuthenticationFailure(reasonCode: AuthenticationFailureCode, requestId?: string): Promise<void> {
    if (!AUTHENTICATION_FAILURE_CODES.includes(reasonCode)) throw new BadRequestException('Unsupported authentication failure code');
    await this.append({ action: 'authentication.failed', outcome: 'FAILURE', reasonCode,
      ...(requestId === undefined ? {} : { requestId: this.bounded(requestId, 'request identifier', 128) }) });
  }

  async recordTenantMembershipSelectionFailure(
    reasonCode: MembershipSelectionFailureCode, verifiedActorId?: string, requestId?: string,
  ): Promise<void> {
    if (!MEMBERSHIP_FAILURE_CODES.includes(reasonCode)) throw new BadRequestException('Unsupported membership-selection failure code');
    const actorId = verifiedActorId === undefined ? undefined : this.bounded(verifiedActorId, 'verified actor identifier', 256);
    await this.append({ action: 'tenant.membership_selection.failed', outcome: 'FAILURE', reasonCode,
      ...(actorId === undefined ? {} : { actorId }),
      ...(requestId === undefined ? {} : { requestId: this.bounded(requestId, 'request identifier', 128) }) });
  }

  async recordPlatformAdminAction(input: {
    verifiedActorId: string;
    operation: PlatformAdminOperation;
    targetType: PlatformAdminTargetType;
    targetId: string;
    outcome: 'SUCCESS' | 'DENIED' | 'FAILURE';
    requestId?: string;
  }): Promise<void> {
    if (!PLATFORM_ADMIN_OPERATIONS.includes(input.operation) ||
      ['platform.grant.issue', 'platform.grant.suspend', 'platform.grant.revoke', 'platform.grant.renew'].includes(input.operation) ||
      !PLATFORM_ADMIN_TARGETS.includes(input.targetType) ||
      !isPlatformAdminTargetValid(input.operation, input.targetType) ||
      (!['SUCCESS', 'DENIED', 'FAILURE'].includes(input.outcome))) {
      throw new BadRequestException('Unsupported platform administrator action');
    }
    await this.append({
      action: 'platform.admin_action', outcome: input.outcome,
      actorId: this.bounded(input.verifiedActorId, 'verified administrator identifier', 256),
      operation: input.operation, targetType: input.targetType,
      targetId: this.bounded(input.targetId, 'target identifier', 256),
      ...(input.requestId === undefined ? {} : { requestId: this.bounded(input.requestId, 'request identifier', 128) }),
    });
  }

  createPlatformApprovalEvent(input: {
    verifiedActorId: string;
    operation: 'platform.approval.request' | 'platform.approval.approve' |
      'platform.approval.reject' | 'platform.approval.consume';
    approvalId: string;
    occurredAt: Date;
  }): PlatformAuditEvent {
    if (!/^[0-9a-f-]{36}$/i.test(input.approvalId) ||
      !['platform.approval.request', 'platform.approval.approve',
        'platform.approval.reject', 'platform.approval.consume'].includes(input.operation) ||
      !Number.isFinite(input.occurredAt.getTime())) {
      throw new BadRequestException('Unsupported transaction-bound approval audit event');
    }
    const payload = Object.freeze({
      schemaVersion: 1 as const,
      eventId: randomUUID(),
      occurredAt: input.occurredAt,
      action: 'platform.admin_action' as const,
      outcome: 'SUCCESS' as const,
      actorId: this.bounded(input.verifiedActorId, 'verified administrator identifier', 256),
      operation: input.operation,
      targetType: 'audit' as const,
      targetId: input.approvalId,
    });
    return Object.freeze({ ...payload, integrityHash: createPlatformAuditIntegrityHash(payload) }) as PlatformAuditEvent;
  }

  createPlatformPolicyEvent(input: {
    verifiedActorId: string;
    targetId: string;
    occurredAt: Date;
  }): PlatformAuditEvent {
    if (!/^[a-f0-9]{64}$/.test(input.targetId) ||
      !(input.occurredAt instanceof Date) || !Number.isFinite(input.occurredAt.getTime())) {
      throw new BadRequestException('Unsupported transaction-bound platform policy audit event');
    }
    const payload = Object.freeze({
      schemaVersion: 1 as const,
      eventId: randomUUID(),
      occurredAt: input.occurredAt,
      action: 'platform.admin_action' as const,
      outcome: 'SUCCESS' as const,
      actorId: this.bounded(input.verifiedActorId, 'verified administrator identifier', 256),
      operation: 'platform.policy.update' as const,
      targetType: 'platform_policy' as const,
      targetId: input.targetId,
    });
    return Object.freeze({ ...payload, integrityHash: createPlatformAuditIntegrityHash(payload) }) as PlatformAuditEvent;
  }

  createPlatformAdminEvent(input: {
    verifiedActorId: string;
    operation: PlatformAdminOperation;
    targetType: PlatformAdminTargetType;
    targetId: string;
    occurredAt: Date;
  }): PlatformAuditEvent {
    if (!input.operation.startsWith('platform.demo_data.') ||
      !['platform.demo_data.create', 'platform.demo_data.enable', 'platform.demo_data.disable',
        'platform.demo_data.hide', 'platform.demo_data.unhide', 'platform.demo_data.remove'].includes(input.operation) ||
      input.targetType !== 'demo_dataset' || !isPlatformAdminTargetValid(input.operation, input.targetType) ||
      !Number.isFinite(input.occurredAt.getTime())) {
      throw new BadRequestException('Unsupported transaction-bound demo-data audit event');
    }
    const payload = Object.freeze({
      schemaVersion: 1 as const,
      eventId: randomUUID(),
      occurredAt: input.occurredAt,
      action: 'platform.admin_action' as const,
      outcome: 'SUCCESS' as const,
      actorId: this.bounded(input.verifiedActorId, 'verified administrator identifier', 256),
      operation: input.operation,
      targetType: input.targetType,
      targetId: this.bounded(input.targetId, 'target identifier', 256),
    });
    return Object.freeze({ ...payload, integrityHash: createPlatformAuditIntegrityHash(payload) }) as PlatformAuditEvent;
  }

  private bounded(value: unknown, field: string, maxLength: number): string {
    if (typeof value !== 'string' || !value.trim() || value.trim().length > maxLength) {
      throw new BadRequestException(`A valid ${field} is required`);
    }
    return value.trim();
  }

  private async append(input: PlatformAuditEventInput): Promise<void> {
    const payload = Object.freeze({ schemaVersion: 1 as const, eventId: randomUUID(), occurredAt: new Date(), ...input });
    const event = Object.freeze({ ...payload, integrityHash: createPlatformAuditIntegrityHash(payload) }) as PlatformAuditEvent;
    await this.database.appendPlatformAuditEvent(event);
  }
}
