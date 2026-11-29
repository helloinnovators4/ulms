export type AuthenticationFailureCode =
  | 'MISSING_BEARER_TOKEN'
  | 'MALFORMED_AUTHORIZATION_HEADER'
  | 'INVALID_OR_EXPIRED_TOKEN';

export type MembershipSelectionFailureCode =
  | 'REQUEST_INVALID'
  | 'NO_ACTIVE_MEMBERSHIP'
  | 'AMBIGUOUS_OR_INVALID_MEMBERSHIP'
  | 'MEMBERSHIP_LOOKUP_UNAVAILABLE';

interface PlatformAuditEventBase {
  readonly schemaVersion: 1;
  readonly eventId: string;
  readonly occurredAt: Date;
  readonly requestId?: string;
  readonly integrityHash: string;
}

export type PlatformAuditEvent = PlatformAuditEventBase & (
  | { readonly action: 'authentication.succeeded'; readonly outcome: 'SUCCESS'; readonly actorId: string; readonly reasonCode?: never }
  | { readonly action: 'authentication.failed'; readonly outcome: 'FAILURE'; readonly reasonCode: AuthenticationFailureCode; readonly actorId?: never }
  | { readonly action: 'tenant.membership_selection.failed'; readonly outcome: 'FAILURE'; readonly reasonCode: MembershipSelectionFailureCode; readonly actorId?: string }
);
