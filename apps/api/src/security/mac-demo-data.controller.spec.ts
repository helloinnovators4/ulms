import { ForbiddenException } from '@nestjs/common';
import { MacDemoDataController } from './mac-demo-data.controller';
import { PlatformDemoDataService } from './platform-demo-data.service';
import { PlatformAdminApprovalService } from './platform-admin-approval.service';

describe('MacDemoDataController', () => {
  const admin = { sub: 'verified-mac-admin', exp: 1795957170, acr: 'urn:ulms:admin:mfa', amr: ['pwd', 'otp'], auth_time: 1795953570 };
  const request = { user: admin, headers: {} };
  const approvals = { decideDemoData: jest.fn() };
  const demoData = {
    listDatasets: jest.fn(),
    standardFixtureTemplate: jest.fn(),
    requestApproval: jest.fn(),
    createDataset: jest.fn(),
    setEnabled: jest.fn(),
    setHidden: jest.fn(),
    removeDataset: jest.fn(),
  };
  const controller = () => new MacDemoDataController(
    demoData as unknown as PlatformDemoDataService,
    approvals as unknown as PlatformAdminApprovalService,
  );

  beforeEach(() => {
    jest.clearAllMocks();
    approvals.decideDemoData.mockResolvedValue(true);
    demoData.listDatasets.mockResolvedValue([]);
    demoData.standardFixtureTemplate.mockResolvedValue({ datasetId: '123e4567-e89b-42d3-a456-426614174000', name: 'ULMS autonomous test fixtures' });
    demoData.requestApproval.mockResolvedValue('123e4567-e89b-42d3-a456-426614174001');
    demoData.createDataset.mockResolvedValue(true);
    demoData.setEnabled.mockResolvedValue(true);
    demoData.setHidden.mockResolvedValue(true);
    demoData.removeDataset.mockResolvedValue(true);
  });

  it('passes only verified OIDC identity claims to the metadata inventory service', async () => {
    await expect(controller().list(request)).resolves.toEqual([]);
    expect(demoData.listDatasets).toHaveBeenCalledWith({
      actorId: admin.sub, acr: admin.acr, amr: admin.amr, auth_time: admin.auth_time,
    });
  });

  it('exposes the standard synthetic fixture only through the guarded service', async () => {
    await expect(controller().standardFixtureTemplate(request)).resolves.toMatchObject({
      datasetId: '123e4567-e89b-42d3-a456-426614174000',
    });
    expect(demoData.standardFixtureTemplate).toHaveBeenCalledWith(expect.objectContaining({ actorId: admin.sub }));
    demoData.standardFixtureTemplate.mockResolvedValue(null);
    await expect(controller().standardFixtureTemplate(request)).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('creates an independently approved request for the exact requested action and dataset', async () => {
    await expect(controller().requestApproval(request, {
      action: 'enable', datasetId: '123e4567-e89b-42d3-a456-426614174000',
    })).resolves.toEqual({ approvalId: '123e4567-e89b-42d3-a456-426614174001' });
    expect(demoData.requestApproval).toHaveBeenCalledWith(expect.objectContaining({
      requester: expect.objectContaining({ actorId: admin.sub }),
      action: 'enable', datasetId: '123e4567-e89b-42d3-a456-426614174000',
    }));
  });

  it('requires the independent approval service to accept each approval decision', async () => {
    await expect(controller().decideApproval(request, '123e4567-e89b-42d3-a456-426614174001', {
      decision: 'APPROVED',
    })).resolves.toEqual({ decided: true });
    expect(approvals.decideDemoData).toHaveBeenCalledWith(expect.objectContaining({
      approver: expect.objectContaining({ actorId: admin.sub }),
      approvalId: '123e4567-e89b-42d3-a456-426614174001', decision: 'APPROVED',
    }));
    approvals.decideDemoData.mockResolvedValue(false);
    await expect(controller().decideApproval(request, '123e4567-e89b-42d3-a456-426614174001', {
      decision: 'REJECTED',
    })).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('exposes only service-approved state changes and removal outcomes', async () => {
    await expect(controller().setEnabled(request, 'dataset-id', { enabled: false, approvalId: 'approval-id' }))
      .resolves.toEqual({ updated: true });
    await expect(controller().setHidden(request, 'dataset-id', { hidden: true, approvalId: 'approval-id' }))
      .resolves.toEqual({ updated: true });
    await expect(controller().remove(request, 'dataset-id', { approvalId: 'approval-id' }))
      .resolves.toEqual({ removed: true });
    expect(demoData.setEnabled).toHaveBeenCalledWith(expect.objectContaining({ enabled: false }));
    expect(demoData.setHidden).toHaveBeenCalledWith(expect.objectContaining({ hidden: true }));
    expect(demoData.removeDataset).toHaveBeenCalledWith(expect.objectContaining({ datasetId: 'dataset-id' }));
  });

  it('does not disclose or report success when the service rejects a mutation', async () => {
    demoData.setEnabled.mockResolvedValue(false);
    await expect(controller().setEnabled(request, 'dataset-id', { enabled: true, approvalId: 'approval-id' }))
      .rejects.toBeInstanceOf(ForbiddenException);
  });

  it('rejects requests without a verified subject', async () => {
    await expect(controller().list({ user: undefined, headers: {} })).rejects.toBeInstanceOf(ForbiddenException);
  });
});
