import { BadRequestException, Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { MongoDatabaseService } from '../database/mongo-database.service';
import { AuthenticationFailureCode, MembershipSelectionFailureCode, PlatformAuditEvent } from './platform-audit-event.types';
import { createPlatformAuditIntegrityHash } from './platform-audit-event-integrity';

const AUTHENTICATION_FAILURE_CODES: readonly AuthenticationFailureCode[] = [
  'MISSING_BEARER_TOKEN', 'MALFORMED_AUTHORIZATION_HEADER', 'INVALID_OR_EXPIRED_TOKEN',
];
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
