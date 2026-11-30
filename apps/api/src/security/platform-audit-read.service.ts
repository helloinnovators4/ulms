import { BadRequestException, Injectable, ServiceUnavailableException } from '@nestjs/common';
import { MongoDatabaseService } from '../database/mongo-database.service';
import { PlatformAuditEventService } from './platform-audit-event.service';

@Injectable()
export class PlatformAuditReadService {
  constructor(
    private readonly database: MongoDatabaseService,
    private readonly audit: PlatformAuditEventService,
  ) {}

  async list(input: {
    actorId: string; requestId?: string; operation?: 'audit.read' | 'audit.export'; from: string; to: string; afterEventId?: string; limit?: string;
  }) {
    if (typeof input.actorId !== 'string' || !input.actorId.trim() || input.actorId.length > 256) {
      throw new BadRequestException('A verified platform administrator identity is required');
    }
    const from = new Date(input.from);
    const to = new Date(input.to);
    const limit = input.limit === undefined ? 50 : Number(input.limit);
    if (!input.from || !input.to || !Number.isFinite(from.getTime()) || !Number.isFinite(to.getTime()) ||
      from.toISOString() !== input.from || to.toISOString() !== input.to ||
      to <= from || to.getTime() - from.getTime() > 31 * 24 * 60 * 60 * 1000 ||
      !Number.isInteger(limit) || limit < 1 || limit > 100 ||
      (input.afterEventId !== undefined &&
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(input.afterEventId))) {
      throw new BadRequestException('Audit query requires an ISO UTC range of at most 31 days, a page size up to 100 and a valid optional cursor');
    }
    try {
      if (!(await this.database.checkReady())) throw new Error('Database readiness could not be confirmed');
      const result = await this.database.listPlatformAuditEvents({
        from, to, ...(input.afterEventId ? { afterEventId: input.afterEventId } : {}), limit,
      });
      await this.audit.recordPlatformAdminAction({
        verifiedActorId: input.actorId.trim(), operation: input.operation ?? 'audit.read',
        targetType: 'audit', targetId: 'platform-audit-events', outcome: 'SUCCESS',
        ...(input.requestId ? { requestId: input.requestId } : {}),
      });
      return {
        items: result.items.map(event => {
          const { integrityHash, ...safeEvent } = event;
          void integrityHash;
          return safeEvent;
        }),
        nextCursor: result.nextCursor,
      };
    } catch {
      try {
        await this.audit.recordPlatformAdminAction({
          verifiedActorId: input.actorId.trim(), operation: input.operation ?? 'audit.read',
          targetType: 'audit', targetId: 'platform-audit-events', outcome: 'FAILURE',
          ...(input.requestId ? { requestId: input.requestId } : {}),
        });
      } catch {
        throw new ServiceUnavailableException('Platform audit read evidence could not be persisted');
      }
      throw new ServiceUnavailableException('Platform audit events are unavailable or failed integrity verification');
    }
  }

  async export(input: {
    actorId: string; requestId?: string; from: string; to: string; afterEventId?: string; limit?: string;
  }) {
    return this.list({ ...input, operation: 'audit.export' });
  }
}
