export type AuthenticationFailureCode =
  | 'MISSING_BEARER_TOKEN'
  | 'MALFORMED_AUTHORIZATION_HEADER'
  | 'INVALID_OR_EXPIRED_TOKEN';

export type MembershipSelectionFailureCode =
  | 'REQUEST_INVALID'
  | 'NO_ACTIVE_MEMBERSHIP'
  | 'AMBIGUOUS_OR_INVALID_MEMBERSHIP'
  | 'MEMBERSHIP_LOOKUP_UNAVAILABLE';

export type PlatformAdminOperation =
  | 'tenant.provision'
  | 'tenant.suspend'
  | 'tenant.reactivate'
  | 'tenant.configuration.update'
  | 'platform.policy.update'
  | 'platform.configuration.update'
  | 'identity.role.assign'
  | 'identity.role.revoke'
  | 'audit.read'
  | 'audit.export'
  | 'platform.grant.issue'
  | 'platform.grant.suspend'
  | 'platform.grant.revoke'
  | 'platform.grant.renew'
  | 'platform.grant.read'
  | 'platform.approval.request'
  | 'platform.approval.approve'
  | 'platform.approval.reject'
  | 'platform.approval.consume'
  | 'platform.demo_data.create'
  | 'platform.demo_data.enable'
  | 'platform.demo_data.disable'
  | 'platform.demo_data.hide'
  | 'platform.demo_data.unhide'
  | 'platform.demo_data.remove'
  | 'platform.demo_data.read'
  | 'platform.integration.register'
  | 'platform.integration.activate'
  | 'platform.integration.suspend'
  | 'platform.integration.retire'
  | 'platform.integration.read'
  | 'platform.infrastructure.configure'
  | 'platform.infrastructure.deploy'
  | 'platform.infrastructure.suspend'
  | 'platform.infrastructure.read';

export type PlatformAdminTargetType =
  | 'tenant'
  | 'platform_policy'
  | 'platform_configuration'
  | 'identity'
  | 'audit'
  | 'demo_dataset'
  | 'integration_provider'
  | 'infrastructure_service';

interface PlatformAuditEventBase {
  readonly schemaVersion: 1;
  readonly eventId: string;
  readonly occurredAt: Date;
  readonly requestId?: string;
  readonly integrityHash: string;
}

export type PlatformAuditEvent = PlatformAuditEventBase & (
  | { readonly action: 'authentication.succeeded'; readonly outcome: 'SUCCESS'; readonly actorId: string; readonly reasonCode?: never; readonly operation?: never; readonly targetType?: never; readonly targetId?: never }
  | { readonly action: 'authentication.failed'; readonly outcome: 'FAILURE'; readonly reasonCode: AuthenticationFailureCode; readonly actorId?: never; readonly operation?: never; readonly targetType?: never; readonly targetId?: never }
  | { readonly action: 'tenant.membership_selection.failed'; readonly outcome: 'FAILURE'; readonly reasonCode: MembershipSelectionFailureCode; readonly actorId?: string; readonly operation?: never; readonly targetType?: never; readonly targetId?: never }
  | { readonly action: 'platform.admin_action'; readonly outcome: 'SUCCESS' | 'DENIED' | 'FAILURE'; readonly actorId: string; readonly operation: PlatformAdminOperation; readonly targetType: PlatformAdminTargetType; readonly targetId: string; readonly subjectActorId?: string; readonly grantReference?: string; readonly permission?: string; readonly reasonCode?: never }
);

export function isPlatformAdminTargetValid(
  operation: PlatformAdminOperation,
  targetType: PlatformAdminTargetType,
): boolean {
  if (operation.startsWith('tenant.')) return targetType === 'tenant';
  if (operation === 'platform.policy.update') return targetType === 'platform_policy';
  if (operation === 'platform.configuration.update') return targetType === 'platform_configuration';
  if (operation.startsWith('identity.') || operation.startsWith('platform.grant.')) return targetType === 'identity';
  if (operation.startsWith('platform.demo_data.')) return targetType === 'demo_dataset';
  if (operation.startsWith('platform.integration.')) return targetType === 'integration_provider';
  if (operation.startsWith('platform.infrastructure.')) return targetType === 'infrastructure_service';
  if (operation.startsWith('platform.approval.')) return targetType === 'audit';
  return targetType === 'audit';
}
