export type AuthenticationFailureCode =
  | 'MISSING_BEARER_TOKEN'
  | 'MALFORMED_AUTHORIZATION_HEADER'
  | 'INVALID_OR_EXPIRED_TOKEN';

export interface PlatformAuditEvent {
  readonly schemaVersion: 1;
  readonly eventId: string;
  readonly occurredAt: Date;
  readonly action: 'authentication.succeeded' | 'authentication.failed';
  readonly outcome: 'SUCCESS' | 'FAILURE';
  readonly actorId?: string;
  readonly reasonCode?: AuthenticationFailureCode;
  readonly requestId?: string;
  readonly integrityHash: string;
}
