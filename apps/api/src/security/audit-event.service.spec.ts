import { BadRequestException } from '@nestjs/common';
import { AuditEventService } from './audit-event.service';
import { TenantRequestContext } from './tenant-request-context';
import { MongoDatabaseService } from '../database/mongo-database.service';

describe('AuditEventService', () => {
  let context: TenantRequestContext;
  let database: { appendTenantAuditEvent: jest.Mock };
  let service: AuditEventService;

  beforeEach(() => {
    context = new TenantRequestContext();
    database = { appendTenantAuditEvent: jest.fn().mockResolvedValue(undefined) };
    service = new AuditEventService(database as unknown as MongoDatabaseService, context);
  });

  it('requires verified tenant context before appending', async () => {
    await expect(service.append({
      action: 'course.update', resourceType: 'course', outcome: 'SUCCESS',
    })).rejects.toBeInstanceOf(BadRequestException);
    expect(database.appendTenantAuditEvent).not.toHaveBeenCalled();
  });

  it('attributes events exclusively to the established actor, tenant and membership', async () => {
    context.establishVerifiedMembership({
      actorId: 'actor-1', tenantId: 'tenant-1', membershipId: 'membership-1', roleIds: [],
    });
    const event = await service.append({
      action: 'course.update', resourceType: 'course', resourceId: 'course-1',
      outcome: 'SUCCESS', requestId: 'request-1',
    });
    expect(event).toMatchObject({
      actorId: 'actor-1', tenantId: 'tenant-1', membershipId: 'membership-1',
      action: 'course.update', resourceType: 'course', resourceId: 'course-1',
      outcome: 'SUCCESS', requestId: 'request-1',
    });
    expect(event.integrityHash).toMatch(/^[a-f0-9]{64}$/);
    expect(database.appendTenantAuditEvent).toHaveBeenCalledWith(event, context);
  });

  it('passes a supplied transaction session to the persistence boundary', async () => {
    context.establishVerifiedMembership({
      actorId: 'actor-1', tenantId: 'tenant-1', membershipId: 'membership-1', roleIds: [],
    });
    const session = { id: 'transaction-session' } as never;
    const event = await service.append({
      action: 'academic.gradebook.score.draft_saved', resourceType: 'grade_entry',
      resourceId: 'enrollment-1', outcome: 'SUCCESS', requestId: 'request-1',
    }, session);
    expect(database.appendTenantAuditEvent).toHaveBeenCalledWith(event, context, session);
  });

  it('rejects invalid event fields and unsupported outcomes', async () => {
    context.establishVerifiedMembership({
      actorId: 'actor-1', tenantId: 'tenant-1', membershipId: 'membership-1', roleIds: [],
    });
    await expect(service.append({
      action: '', resourceType: 'course', outcome: 'SUCCESS',
    })).rejects.toBeInstanceOf(BadRequestException);
    await expect(service.append({
      action: 'course.update', resourceType: 'course', outcome: 'INVALID' as never,
    })).rejects.toBeInstanceOf(BadRequestException);
    expect(database.appendTenantAuditEvent).not.toHaveBeenCalled();
  });
});
