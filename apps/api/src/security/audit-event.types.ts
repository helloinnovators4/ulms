export type AuditOutcome = 'SUCCESS' | 'DENIED' | 'FAILURE';

export interface AppendTenantAuditEventInput {
  action: string;
  resourceType: string;
  resourceId?: string;
  outcome: AuditOutcome;
  requestId?: string;
  occurredAt?: Date;
}

export interface TenantAuditEvent {
  readonly schemaVersion: 1;
  readonly eventId: string;
  readonly occurredAt: Date;
  readonly tenantId: string;
  readonly actorId: string;
  readonly membershipId: string;
  readonly action: string;
  readonly resourceType: string;
  readonly resourceId?: string;
  readonly outcome: AuditOutcome;
  readonly requestId?: string;
  readonly integrityHash: string;
}

export type TenantAuditEventPayload = Omit<TenantAuditEvent, 'integrityHash'>;
