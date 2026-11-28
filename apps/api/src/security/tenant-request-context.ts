import { Injectable, Scope } from '@nestjs/common';

/**
 * Per-request capability established only after OIDC identity and active
 * tenant membership have been verified. Repository factories require this
 * object rather than accepting caller-controlled tenant ID strings.
 */
@Injectable({ scope: Scope.REQUEST })
export class TenantRequestContext {
  private verified?: Readonly<{
    actorId: string;
    tenantId: string;
    membershipId: string;
    roleIds: readonly string[];
  }>;

  establishVerifiedMembership(input: {
    actorId: string;
    tenantId: string;
    membershipId: string;
    roleIds: readonly string[];
  }): void {
    if (this.verified) throw new Error('Tenant request context is already established');
    if (!input.actorId.trim() || !input.tenantId.trim() || !input.membershipId.trim() ||
      !Array.isArray(input.roleIds) || input.roleIds.some((role) => typeof role !== 'string' || !role.trim())) {
      throw new Error('A valid verified membership is required to establish tenant context');
    }
    this.verified = Object.freeze({
      actorId: input.actorId.trim(),
      tenantId: input.tenantId.trim(),
      membershipId: input.membershipId.trim(),
      roleIds: Object.freeze([...new Set(input.roleIds.map((role) => role.trim()))]),
    });
  }

  clear(): void {
    this.verified = undefined;
  }

  get isEstablished(): boolean {
    return this.verified !== undefined;
  }

  get actorId(): string {
    return this.requireVerified().actorId;
  }

  get tenantId(): string {
    return this.requireVerified().tenantId;
  }

  get membershipId(): string {
    return this.requireVerified().membershipId;
  }

  get roleIds(): readonly string[] {
    return this.requireVerified().roleIds;
  }

  requireTenantId(): string {
    return this.requireVerified().tenantId;
  }

  private requireVerified() {
    if (!this.verified) throw new Error('Verified tenant request context is not established');
    return this.verified;
  }
}
