import { BadRequestException, Injectable } from '@nestjs/common';
import { createHash, randomUUID } from 'node:crypto';
import { MongoDatabaseService } from '../database/mongo-database.service';
import { AuthenticationFailureCode, PlatformAuditEvent } from './platform-audit-event.types';

const FAILURE_CODES: readonly AuthenticationFailureCode[] = [
  'MISSING_BEARER_TOKEN', 'MALFORMED_AUTHORIZATION_HEADER', 'INVALID_OR_EXPIRED_TOKEN',
];

@Injectable()
export class PlatformAuditEventService {
  constructor(private readonly database: MongoDatabaseService) {}

  async recordAuthenticationSuccess(actorId: string, requestId?: string): Promise<void> {
    const actor = this.bounded(actorId, 'actor identifier', 256);
    await this.append({
      action: 'authentication.succeeded', outcome: 'SUCCESS', actorId: actor,
      ...(requestId === undefined ? {} : { requestId: this.bounded(requestId, 'request identifier', 128) }),
    });
  }

  async recordAuthenticationFailure(reasonCode: AuthenticationFailureCode, requestId?: string): Promise<void> {
    if (!FAILURE_CODES.includes(reasonCode)) throw new BadRequestException('Unsupported authentication failure code');
    await this.append({
      action: 'authentication.failed', outcome: 'FAILURE', reasonCode,
      ...(requestId === undefined ? {} : { requestId: this.bounded(requestId, 'request identifier', 128) }),
    });
  }

  private bounded(value: unknown, field: string, maxLength: number): string {
    if (typeof value !== 'string' || !value.trim() || value.trim().length > maxLength) {
      throw new BadRequestException(`A valid ${field} is required`);
    }
    return value.trim();
  }

  private async append(input: Omit<PlatformAuditEvent, 'schemaVersion' | 'eventId' | 'occurredAt' | 'integrityHash'>): Promise<void> {
    const payload = Object.freeze({ schemaVersion: 1 as const, eventId: randomUUID(), occurredAt: new Date(), ...input });
    const canonical = JSON.stringify({
      schemaVersion: payload.schemaVersion, eventId: payload.eventId,
      occurredAt: payload.occurredAt.toISOString(), action: payload.action, outcome: payload.outcome,
      ...(payload.actorId === undefined ? {} : { actorId: payload.actorId }),
      ...(payload.reasonCode === undefined ? {} : { reasonCode: payload.reasonCode }),
      ...(payload.requestId === undefined ? {} : { requestId: payload.requestId }),
    });
    const event: PlatformAuditEvent = Object.freeze({
      ...payload,
      integrityHash: createHash('sha256').update(canonical, 'utf8').digest('hex'),
    });
    await this.database.appendPlatformAuditEvent(event);
  }
}
