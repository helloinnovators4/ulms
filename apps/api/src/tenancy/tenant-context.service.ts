import { Injectable, Scope, UnauthorizedException } from '@nestjs/common';
import { TenantRequestContext } from '../security/tenant-request-context';

export interface RequiredTenantContext {
  readonly tenantId: string;
  readonly subjectId: string;
  readonly actorId: string;
  readonly membershipId: string;
  readonly roleIds: readonly string[];
  readonly roles: readonly string[];
  readonly isEstablished: true;
}

/** Maps the verified request capability to the domain context shape. */
@Injectable({ scope: Scope.REQUEST })
export class TenantContextService {
  constructor(private readonly context: TenantRequestContext) {}

  require(): RequiredTenantContext {
    if (!this.context.isEstablished) {
      throw new UnauthorizedException('Verified tenant context is required');
    }
    const roleIds = [...this.context.roleIds];
    return Object.freeze({
      tenantId: this.context.tenantId,
      subjectId: this.context.actorId,
      actorId: this.context.actorId,
      membershipId: this.context.membershipId,
      roleIds: Object.freeze(roleIds),
      roles: Object.freeze(roleIds),
      isEstablished: true
    });
  }

  get tenantId(): string { return this.require().tenantId; }
  get subjectId(): string { return this.require().subjectId; }
  get membershipId(): string { return this.require().membershipId; }
  get roleIds(): readonly string[] { return this.require().roleIds; }
  get isEstablished(): boolean { return this.context.isEstablished; }
  requireTenantId(): string { return this.require().tenantId; }
}
