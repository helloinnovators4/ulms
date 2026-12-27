import { Injectable, Scope } from '@nestjs/common';
import { types as utilTypes } from 'node:util';

/**
 * Per-request capability established only after OIDC identity and active
 * tenant membership have been verified. Repository factories require this
 * object rather than accepting caller-controlled tenant ID strings.
 */
@Injectable({ scope: Scope.REQUEST })
export class TenantRequestContext {
  #verified?: Readonly<{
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
    if (this.#verified) throw new Error('Tenant request context is already established');

    try {
      if (!input || typeof input !== 'object' || utilTypes.isProxy(input) || Array.isArray(input)) throw new Error();
      const prototype = Object.getPrototypeOf(input);
      if (prototype !== Object.prototype && prototype !== null) throw new Error();
      const keys = Reflect.ownKeys(input);
      const allowed = new Set(['actorId', 'tenantId', 'membershipId', 'roleIds']);
      if (keys.length !== allowed.size || keys.some((key) => typeof key !== 'string' || !allowed.has(key))) {
        throw new Error();
      }

      const values: Record<string, unknown> = Object.create(null);
      for (const key of keys as string[]) {
        const descriptor = Object.getOwnPropertyDescriptor(input, key);
        if (!descriptor || !descriptor.enumerable || !Object.prototype.hasOwnProperty.call(descriptor, 'value')) {
          throw new Error();
        }
        values[key] = descriptor.value;
      }

      const actorId = this.normalizeIdentifier(values.actorId, 256);
      const tenantId = this.normalizeIdentifier(values.tenantId, 128);
      const membershipId = this.normalizeIdentifier(values.membershipId, 256);
      const roleIds = this.snapshotRoleIds(values.roleIds);
      this.#verified = Object.freeze({
        actorId,
        tenantId,
        membershipId,
        roleIds: Object.freeze(roleIds),
      });
    } catch {
      throw new Error('A valid verified membership is required to establish tenant context');
    }
  }

  private normalizeIdentifier(value: unknown, maximumLength: number): string {
    if (typeof value !== 'string') throw new Error();
    const normalized = value.trim();
    if (!normalized || normalized.length > maximumLength) throw new Error();
    return normalized;
  }

  private snapshotRoleIds(input: unknown): string[] {
    if (utilTypes.isProxy(input) || !Array.isArray(input) || Object.getPrototypeOf(input) !== Array.prototype) throw new Error();
    const lengthDescriptor = Object.getOwnPropertyDescriptor(input, 'length');
    if (!lengthDescriptor || !Object.prototype.hasOwnProperty.call(lengthDescriptor, 'value') ||
      !Number.isSafeInteger(lengthDescriptor.value) || lengthDescriptor.value < 0 || lengthDescriptor.value > 100) {
      throw new Error();
    }
    const length = lengthDescriptor.value as number;
    const keys = Reflect.ownKeys(input);
    if (keys.length !== length + 1 || keys.some((key) => typeof key !== 'string' ||
      (key !== 'length' && (!/^(0|[1-9]\d*)$/.test(key) || Number(key) >= length)))) {
      throw new Error();
    }
    const roles: string[] = [];
    for (let index = 0; index < length; index += 1) {
      const descriptor = Object.getOwnPropertyDescriptor(input, String(index));
      if (!descriptor || !descriptor.enumerable || !Object.prototype.hasOwnProperty.call(descriptor, 'value')) {
        throw new Error();
      }
      roles.push(this.normalizeIdentifier(descriptor.value, 128));
    }
    return [...new Set(roles)];
  }

  clear(): void {
    this.#verified = undefined;
  }

  get isEstablished(): boolean {
    return this.#verified !== undefined;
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
    if (!this.#verified) throw new Error('Verified tenant request context is not established');
    return this.#verified;
  }
}
