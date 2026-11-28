import { BadRequestException, Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { MongoDatabaseService } from '../database/mongo-database.service';
import { TenantRequestContext } from './tenant-request-context';
import { createAuditIntegrityHash } from './audit-event-integrity';
import { AppendTenantAuditEventInput, TenantAuditEvent, TenantAuditEventPayload } from './audit-event.types';

function requireBoundedString(value: unknown, field: string, maxLength: number): string {
  if (typeof value !== 'string' || !value.trim() || value.trim().length > maxLength) {
    throw new BadRequestException(`A valid ${field} is required`);
  }
  return value.trim();
}

@Injectable()
export class AuditEventService {
  constructor(
    private readonly database: MongoDatabaseService,
    private readonly tenantContext: TenantRequestContext,
  ) {}

  async append(input: AppendTenantAuditEventInput): Promise<Readonly<TenantAuditEvent>> {
    if (!this.tenantContext.isEstablished) {
      throw new BadRequestException('Verified tenant context is required to record an audit event');
    }
    const action = requireBoundedString(input?.action, 'audit action', 128);
    const resourceType = requireBoundedString(input?.resourceType, 'resource type', 128);
    const resourceId = input.resourceId === undefined
      ? undefined
      : requireBoundedString(input.resourceId, 'resource identifier', 256);
    if (!['SUCCESS', 'DENIED', 'FAILURE'].includes(input.outcome)) {
      throw new BadRequestException('A valid audit outcome is required');
    }
    const requestId = input.requestId === undefined
      ? undefined
      : requireBoundedString(input.requestId, 'request identifier', 128);
    const occurredAt = input.occurredAt ?? new Date();
    if (!(occurredAt instanceof Date) || !Number.isFinite(occurredAt.getTime())) {
      throw new BadRequestException('A valid audit timestamp is required');
    }

    const payload: TenantAuditEventPayload = Object.freeze({
      schemaVersion: 1,
      eventId: randomUUID(),
      occurredAt: new Date(occurredAt.getTime()),
      tenantId: this.tenantContext.tenantId,
      actorId: this.tenantContext.actorId,
      membershipId: this.tenantContext.membershipId,
      action,
      resourceType,
      ...(resourceId === undefined ? {} : { resourceId }),
      outcome: input.outcome,
      ...(requestId === undefined ? {} : { requestId }),
    });
    const event: TenantAuditEvent = Object.freeze({
      ...payload,
      integrityHash: createAuditIntegrityHash(payload),
    });
    await this.database.appendTenantAuditEvent(event, this.tenantContext);
    return event;
  }
}
