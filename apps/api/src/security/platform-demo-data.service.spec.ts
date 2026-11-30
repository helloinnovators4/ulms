import { MongoDatabaseService } from '../database/mongo-database.service';
import { PlatformAdminAuthorizationService } from './platform-admin-authorization.service';
import { PlatformAdminApprovalService } from './platform-admin-approval.service';
import { PlatformAuditEventService } from './platform-audit-event.service';
import { PlatformDemoDataService } from './platform-demo-data.service';
import { ULMS_DEMO_FIXTURE_RECORDS } from '../testing/demo-data-fixtures';

describe('PlatformDemoDataService', () => {
  const oldNodeEnv = process.env.NODE_ENV;
  const database = {
    createDemoDataDatasetWithAudit: jest.fn(),
    updateDemoDataDatasetWithAudit: jest.fn(),
    removeDemoDataDatasetWithAudit: jest.fn(),
    listDemoDataDatasets: jest.fn(),
  };
  const authorization = { authorize: jest.fn(), evaluate: jest.fn() };
  const approvals = { request: jest.fn(), hasRecentMfa: jest.fn() };
  const audit = { createPlatformAdminEvent: jest.fn(), recordPlatformAdminAction: jest.fn().mockResolvedValue(undefined) };
  const now = new Date('2026-11-29T10:00:00.000Z');
  const admin = { actorId: 'platform-admin-1', acr: 'urn:ulms:admin:mfa', amr: ['pwd', 'otp'], auth_time: Math.floor(now.getTime() / 1000) - 10 };
  const datasetId = '123e4567-e89b-42d3-a456-426614174000';
  const approvalId = '123e4567-e89b-42d3-a456-426614174001';
  const service = () => new PlatformDemoDataService(
    database as unknown as MongoDatabaseService,
    authorization as unknown as PlatformAdminAuthorizationService,
    approvals as unknown as PlatformAdminApprovalService,
    audit as unknown as PlatformAuditEventService,
  );

  beforeEach(() => {
    process.env.NODE_ENV = 'test';
    database.createDemoDataDatasetWithAudit.mockReset().mockResolvedValue(undefined);
    database.updateDemoDataDatasetWithAudit.mockReset().mockResolvedValue(true);
    database.removeDemoDataDatasetWithAudit.mockReset().mockResolvedValue(true);
    database.listDemoDataDatasets.mockReset().mockResolvedValue([{ datasetId, name: 'Demo', enabled: false, hidden: true, recordCount: 4 }]);
    authorization.authorize.mockReset().mockResolvedValue(true);
    authorization.evaluate.mockReset().mockResolvedValue({ allowed: true, outcome: 'SUCCESS' });
    approvals.request.mockReset().mockResolvedValue(approvalId);
    approvals.hasRecentMfa.mockReset().mockReturnValue(true);
    audit.createPlatformAdminEvent.mockReset().mockImplementation(input => ({ ...input, action: 'platform.admin_action', outcome: 'SUCCESS' }));
    audit.recordPlatformAdminAction.mockReset().mockResolvedValue(undefined);
  });

  afterAll(() => {
    if (oldNodeEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = oldNodeEnv;
  });

  const dataset = () => ({
    datasetId, name: 'ULMS autonomous test fixtures', description: 'Fictional, deterministic test data',
    environment: 'TEST' as const, records: ULMS_DEMO_FIXTURE_RECORDS,
  });

  it('returns a fresh, synthetic standard fixture manifest only after MAC permission, MFA and audit checks', async () => {
    const template = await service().standardFixtureTemplate(admin, now);
    expect(template).toMatchObject({
      name: 'ULMS autonomous test fixtures', environment: 'TEST',
      records: expect.arrayContaining([
        expect.objectContaining({ fixtureId: 'demo-institution-001', demoOnly: true }),
        expect.objectContaining({ fixtureId: 'demo-student-001', demoOnly: true }),
        expect.objectContaining({ fixtureId: 'demo-course-001', demoOnly: true }),
        expect.objectContaining({ fixtureId: 'demo-enrolment-001', demoOnly: true }),
      ]),
    });
    expect(template?.datasetId).toMatch(/^[0-9a-f-]{36}$/i);
    expect(authorization.evaluate).toHaveBeenCalledWith(expect.objectContaining({
      actorId: admin.actorId, operation: 'platform.demo_data.read',
      targetType: 'demo_dataset', targetId: 'standard-fixture-template', now,
    }));
    expect(audit.recordPlatformAdminAction).toHaveBeenCalledWith(expect.objectContaining({
      verifiedActorId: admin.actorId, operation: 'platform.demo_data.read', targetId: 'standard-fixture-template', outcome: 'SUCCESS',
    }));
    expect(database.createDemoDataDatasetWithAudit).not.toHaveBeenCalled();
  });

  it('does not disclose fixture templates without permission or recent MFA', async () => {
    authorization.evaluate.mockResolvedValue({ allowed: false, outcome: 'DENIED' });
    await expect(service().standardFixtureTemplate(admin, now)).resolves.toBeNull();
    expect(audit.recordPlatformAdminAction).toHaveBeenCalledWith(expect.objectContaining({ targetId: 'standard-fixture-template', outcome: 'DENIED' }));
    authorization.authorize.mockResolvedValue(true);
    approvals.hasRecentMfa.mockReturnValue(false);
    await expect(service().standardFixtureTemplate(admin, now)).resolves.toBeNull();
    expect(authorization.evaluate).toHaveBeenCalledTimes(1);
    expect(audit.recordPlatformAdminAction).toHaveBeenLastCalledWith(expect.objectContaining({
      targetId: 'standard-fixture-template', outcome: 'DENIED',
    }));
  });

  it('uses independent approval, MFA, MAC permission and an exact dataset target for each action', async () => {
    await expect(service().requestApproval({ requester: admin, action: 'enable', datasetId, now })).resolves.toBe(approvalId);
    expect(approvals.request).toHaveBeenCalledWith(expect.objectContaining({
      requester: admin, operation: 'platform.demo_data.enable', targetType: 'demo_dataset', targetId: datasetId, now,
    }));
  });

  it('provides MAC with an MFA-authorized, audited metadata-only dataset inventory', async () => {
    await expect(service().listDatasets(admin, now)).resolves.toEqual([
      { datasetId, name: 'Demo', enabled: false, hidden: true, recordCount: 4 },
    ]);
    expect(authorization.evaluate).toHaveBeenCalledWith(expect.objectContaining({
      actorId: admin.actorId, operation: 'platform.demo_data.read', targetType: 'demo_dataset', targetId: 'inventory', now,
    }));
    expect(audit.recordPlatformAdminAction).toHaveBeenCalledWith(expect.objectContaining({
      verifiedActorId: admin.actorId, operation: 'platform.demo_data.read', targetType: 'demo_dataset',
      targetId: 'inventory', outcome: 'SUCCESS',
    }));
  });

  it('audits denied demo inventory reads and fails closed if denial evidence cannot be persisted', async () => {
    authorization.evaluate.mockResolvedValue({ allowed: false, outcome: 'DENIED' });
    await expect(service().listDatasets(admin, now)).resolves.toEqual([]);
    expect(database.listDemoDataDatasets).not.toHaveBeenCalled();
    expect(audit.recordPlatformAdminAction).toHaveBeenCalledWith(expect.objectContaining({
      verifiedActorId: admin.actorId, operation: 'platform.demo_data.read', targetId: 'inventory', outcome: 'DENIED',
    }));
    audit.recordPlatformAdminAction.mockRejectedValue(new Error('audit unavailable'));
    await expect(service().listDatasets(admin, now)).rejects.toThrow('audit evidence could not be persisted');
    expect(database.listDemoDataDatasets).not.toHaveBeenCalled();
  });


  it('records authorization provider failures as FAILURE rather than DENIED', async () => {
    authorization.evaluate.mockResolvedValue({ allowed: false, outcome: 'FAILURE' });
    await expect(service().listDatasets(admin, now)).resolves.toEqual([]);
    expect(database.listDemoDataDatasets).not.toHaveBeenCalled();
    expect(audit.recordPlatformAdminAction).toHaveBeenCalledWith(expect.objectContaining({
      operation: 'platform.demo_data.read', targetId: 'inventory', outcome: 'FAILURE',
    }));
  });

  it('binds create approval to the exact canonical fixture manifest', async () => {
    await expect(service().requestApproval({
      requester: admin, action: 'create', datasetId, dataset: dataset(), now,
    })).resolves.toBe(approvalId);
    const approvedTarget = approvals.request.mock.calls[0][0].targetId as string;
    expect(approvedTarget).toMatch(/^[a-f0-9]{64}$/);
    const changed = { ...dataset(), records: dataset().records.map((record, index) => index === 0
      ? { ...record, displayName: record.displayName + ' altered' } : record) };
    await expect(service().createDataset({ administrator: admin, dataset: changed, approvalId, now })).resolves.toBe(true);
    const executionTarget = authorization.authorize.mock.calls[0][0].targetId as string;
    expect(executionTarget).toMatch(/^[a-f0-9]{64}$/);
    expect(executionTarget).not.toBe(approvedTarget);
  });

  it('does not issue a create approval without a valid fixture manifest', async () => {
    await expect(service().requestApproval({ requester: admin, action: 'create', datasetId, now })).resolves.toBeNull();
    expect(approvals.request).not.toHaveBeenCalled();
  });

  it('creates fixtures disabled and hidden by default in the isolated demo registry', async () => {
    await expect(service().createDataset({ administrator: admin, dataset: dataset(), approvalId, now })).resolves.toBe(true);
    expect(authorization.authorize).toHaveBeenCalledWith(expect.objectContaining({
      actorId: admin.actorId, operation: 'platform.demo_data.create', targetType: 'demo_dataset', targetId: expect.stringMatching(/^[a-f0-9]{64}$/), approvalId,
    }));
    expect(database.createDemoDataDatasetWithAudit).toHaveBeenCalledWith(expect.objectContaining({
      dataset: expect.objectContaining({
        datasetId, environment: 'TEST', enabled: false, hidden: true,
        createdBy: admin.actorId, records: expect.arrayContaining([expect.objectContaining({ demoOnly: true })]),
      }),
      event: expect.objectContaining({ operation: 'platform.demo_data.create', outcome: 'SUCCESS' }),
    }));
  });

  it('rejects fixture attributes that could contain sensitive personal or financial data', async () => {
    const unsafe = { ...dataset(), records: [{ ...ULMS_DEMO_FIXTURE_RECORDS[0], attributes: {
      ...ULMS_DEMO_FIXTURE_RECORDS[0].attributes, dateOfBirth: '2000-01-01', nationalId: 'synthetic-id',
    } }] };
    await expect(service().createDataset({ administrator: admin, dataset: unsafe, approvalId, now })).resolves.toBe(false);
    expect(database.createDemoDataDatasetWithAudit).not.toHaveBeenCalled();
  });

  it('rejects case-variant email keys containing non-synthetic addresses', async () => {
    for (const key of ['Email', 'EMAIL']) {
      const unsafe = { ...dataset(), records: [{ ...ULMS_DEMO_FIXTURE_RECORDS[0], attributes: {
        ...ULMS_DEMO_FIXTURE_RECORDS[0].attributes, [key]: 'person@example.com',
      } }] };
      await expect(service().createDataset({ administrator: admin, dataset: unsafe, approvalId, now })).resolves.toBe(false);
    }
    expect(database.createDemoDataDatasetWithAudit).not.toHaveBeenCalled();
  });

  it('rejects fixtures not explicitly marked as demo-only', async () => {
    const invalid = { ...dataset(), records: [{ ...ULMS_DEMO_FIXTURE_RECORDS[0], demoOnly: false as true }] };
    await expect(service().createDataset({ administrator: admin, dataset: invalid, approvalId, now })).resolves.toBe(false);
    expect(database.createDemoDataDatasetWithAudit).not.toHaveBeenCalled();
  });

  it('supports MAC enable/disable and hide/unhide controls with distinct approved actions', async () => {
    await expect(service().setEnabled({ administrator: admin, datasetId, enabled: true, approvalId, now })).resolves.toBe(true);
    await expect(service().setEnabled({ administrator: admin, datasetId, enabled: false, approvalId, now })).resolves.toBe(true);
    await expect(service().setHidden({ administrator: admin, datasetId, hidden: true, approvalId, now })).resolves.toBe(true);
    await expect(service().setHidden({ administrator: admin, datasetId, hidden: false, approvalId, now })).resolves.toBe(true);
    expect(database.updateDemoDataDatasetWithAudit).toHaveBeenCalledTimes(4);
    expect(database.updateDemoDataDatasetWithAudit).toHaveBeenNthCalledWith(1, expect.objectContaining({
      patch: { enabled: true }, event: expect.objectContaining({ operation: 'platform.demo_data.enable' }),
    }));
    expect(database.updateDemoDataDatasetWithAudit).toHaveBeenNthCalledWith(4, expect.objectContaining({
      patch: { hidden: false }, event: expect.objectContaining({ operation: 'platform.demo_data.unhide' }),
    }));
  });

  it('permits permanent removal only through the dedicated approved MAC operation', async () => {
    await expect(service().removeDataset({ administrator: admin, datasetId, approvalId, now })).resolves.toBe(true);
    expect(database.removeDemoDataDatasetWithAudit).toHaveBeenCalledWith(expect.objectContaining({
      datasetId, actorId: admin.actorId, event: expect.objectContaining({ operation: 'platform.demo_data.remove' }),
    }));
  });

  it('fails closed in production and when recent MFA or approval is unavailable', async () => {
    process.env.NODE_ENV = 'production';
    await expect(service().createDataset({ administrator: admin, dataset: dataset(), approvalId, now })).resolves.toBe(false);
    expect(database.createDemoDataDatasetWithAudit).not.toHaveBeenCalled();
    process.env.NODE_ENV = 'test';
    approvals.hasRecentMfa.mockReturnValue(false);
    await expect(service().setEnabled({ administrator: admin, datasetId, enabled: true, approvalId, now })).resolves.toBe(false);
    expect(authorization.authorize).not.toHaveBeenCalled();
  });
});
