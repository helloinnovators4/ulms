import { PlatformAdminOperation, PlatformAdminTargetType } from './platform-audit-event.types';

export type PlatformAdminPermission =
  | 'tenant.lifecycle.manage'
  | 'tenant.configuration.manage'
  | 'platform.policy.manage'
  | 'platform.configuration.manage'
  | 'identity.platform_access.manage'
  | 'platform.action.approve'
  | 'platform.grant.manage'
  | 'platform.demo_data.manage'
  | 'platform.integration.manage'
  | 'platform.infrastructure.manage'
  | 'audit.read'
  | 'audit.export';

export interface PlatformAdminGrant {
  actorId: string;
  permission: PlatformAdminPermission;
  status: 'ACTIVE' | 'SUSPENDED' | 'REVOKED';
  validFrom: Date;
  validUntil: Date;
  grantedBy: string;
  grantReference: string;
}

export interface PlatformAdminApproval {
  approvalId: string;
  requestedBy: string;
  approvedBy?: string;
  operation: PlatformAdminOperation;
  targetType: PlatformAdminTargetType;
  targetId: string;
  status: 'PENDING' | 'APPROVED' | 'CONSUMED' | 'REJECTED' | 'EXPIRED';
  expiresAt: Date;
  consumedAt?: Date;
}

export const PLATFORM_ADMIN_PERMISSION_BY_OPERATION: Readonly<Partial<Record<PlatformAdminOperation, PlatformAdminPermission>>> = {
  'tenant.provision': 'tenant.lifecycle.manage',
  'tenant.suspend': 'tenant.lifecycle.manage',
  'tenant.reactivate': 'tenant.lifecycle.manage',
  'tenant.configuration.update': 'tenant.configuration.manage',
  'platform.policy.update': 'platform.policy.manage',
  'platform.configuration.update': 'platform.configuration.manage',
  'identity.role.assign': 'identity.platform_access.manage',
  'identity.role.revoke': 'identity.platform_access.manage',
  'audit.read': 'audit.read',
  'audit.export': 'audit.export',
  'platform.grant.issue': 'platform.grant.manage',
  'platform.grant.suspend': 'platform.grant.manage',
  'platform.grant.revoke': 'platform.grant.manage',
  'platform.grant.renew': 'platform.grant.manage',
  'platform.grant.read': 'platform.grant.manage',
  'platform.demo_data.create': 'platform.demo_data.manage',
  'platform.demo_data.enable': 'platform.demo_data.manage',
  'platform.demo_data.disable': 'platform.demo_data.manage',
  'platform.demo_data.hide': 'platform.demo_data.manage',
  'platform.demo_data.unhide': 'platform.demo_data.manage',
  'platform.demo_data.remove': 'platform.demo_data.manage',
  'platform.demo_data.read': 'platform.demo_data.manage',
  'platform.integration.register': 'platform.integration.manage',
  'platform.integration.activate': 'platform.integration.manage',
  'platform.integration.suspend': 'platform.integration.manage',
  'platform.integration.retire': 'platform.integration.manage',
  'platform.integration.read': 'platform.integration.manage',
  'platform.infrastructure.configure': 'platform.infrastructure.manage',
  'platform.infrastructure.deploy': 'platform.infrastructure.manage',
  'platform.infrastructure.suspend': 'platform.infrastructure.manage',
  'platform.infrastructure.read': 'platform.infrastructure.manage',
};

export const HIGH_IMPACT_PLATFORM_OPERATIONS: readonly PlatformAdminOperation[] = [
  'tenant.provision', 'tenant.suspend', 'tenant.reactivate',
  'platform.policy.update', 'platform.configuration.update',
  'identity.role.assign', 'identity.role.revoke', 'audit.export',
  'platform.grant.issue', 'platform.grant.suspend', 'platform.grant.revoke', 'platform.grant.renew',
  'platform.demo_data.create', 'platform.demo_data.enable', 'platform.demo_data.disable',
  'platform.demo_data.hide', 'platform.demo_data.unhide', 'platform.demo_data.remove',
  'platform.integration.register', 'platform.integration.activate', 'platform.integration.suspend', 'platform.integration.retire',
  'platform.infrastructure.configure', 'platform.infrastructure.deploy', 'platform.infrastructure.suspend',
];

export function isHighImpactPlatformOperation(operation: PlatformAdminOperation): boolean {
  return HIGH_IMPACT_PLATFORM_OPERATIONS.includes(operation);
}
