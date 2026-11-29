import { ForbiddenException } from '@nestjs/common';
import { AuthenticatedApiRequest } from './oidc-authentication.guard';
import { MasterAdminDashboardService } from './master-admin-dashboard.service';
import { MasterAdminDashboardController } from './master-admin-dashboard.controller';

describe('MasterAdminDashboardController', () => {
  it('uses the verified OIDC subject as the dashboard actor', async () => {
    const dashboard = { getOverview: jest.fn().mockResolvedValue({ status: 'ready' }) } as unknown as MasterAdminDashboardService;
    const controller = new MasterAdminDashboardController(dashboard);
    await expect(controller.overview({ user: { sub: 'admin-1' } } as AuthenticatedApiRequest))
      .resolves.toEqual({ status: 'ready' });
    expect(dashboard.getOverview).toHaveBeenCalledWith('admin-1');
  });

  it('rejects requests without a verified OIDC subject', async () => {
    const dashboard = { getOverview: jest.fn() } as unknown as MasterAdminDashboardService;
    const controller = new MasterAdminDashboardController(dashboard);
    await expect(controller.overview({ user: undefined } as AuthenticatedApiRequest)).rejects.toBeInstanceOf(ForbiddenException);
    expect(dashboard.getOverview).not.toHaveBeenCalled();
  });
});
