export type AuthenticationFailureCode =
  | 'MISSING_BEARER_TOKEN'
  | 'MALFORMED_AUTHORIZATION_HEADER'
  | 'INVALID_OR_EXPIRED_TOKEN';

export type TenantMembershipFailureCode =
  | 'MISSING_TENANT_SELECTOR'
  | 'MALFORMED_TENANT_SELECTOR'
  | 'MEMBERSHIP_NOT_AVAILABLE'
  | 'MEMBERSHIP_LOOKUP_UNAVAILABLE';

export type PlatformAuditAction =
  | 'authentication.succeeded'
  | 'authentication.failed'
  | 'tenant.membership_selection.failed';

export interface PlatformAuditEvent {
  readonly schemaVersion: 1;
  readonly eventId: string;
  readonly occurredAt: Date;
  readonly action: PlatformAuditAction;
  readonly outcome: 'SUCCESS' | 'FAILURE';
  readonly actorId?: string;
  readonly reasonCode?: AuthenticationFailureCode | TenantMembershipFailureCode;
  readonly requestId?: string;
  readonly integrityHash: string;
}
