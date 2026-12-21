import {
  definePlatformIntegrationRegistration,
  evaluatePlatformIntegrationTransition,
} from './platform-integration-administration-policy';

describe('MAC-004 platform integration administration policy', () => {
  const now = new Date('2026-12-21T12:00:00.000Z');
  const base = {
    providerId: 'campus-idp',
    adapterId: 'campus.identity',
    adapterVersion: '1.2.0',
    category: 'identity',
    displayName: 'Campus identity provider',
    endpoint: 'https://identity.example.edu/v1',
    authMode: 'oauth2-client-credentials',
    secretReference: 'secret://integrations/campus-idp/client',
    capabilities: ['identity:lookup', 'identity:provision'],
    scope: { kind: 'tenant' as const, tenantId: 'north-campus' },
    status: 'DRAFT' as const,
    revision: 1,
    actorId: 'operator-1',
    changedAt: '2026-12-21T11:00:00.000Z',
    reason: 'Register approved campus identity integration',
  };

  it('creates immutable tenant-scoped provider metadata without secret material', () => {
    const registration = definePlatformIntegrationRegistration(base, now);
    expect(registration.schemaVersion).toBe(1);
    expect(registration.scope.tenantId).toBe('north-campus');
    expect(registration.status).toBe('DRAFT');
    expect(Object.isFrozen(registration)).toBe(true);
    expect(Object.isFrozen(registration.scope)).toBe(true);
    expect(Object.isFrozen(registration.capabilities)).toBe(true);
    expect(JSON.stringify(registration)).not.toContain('client-secret-value');
  });

  it('rejects unsafe endpoints, embedded credentials and non-HTTPS URLs', () => {
    for (const endpoint of [
      'http://identity.example.edu',
      'https://user:password@identity.example.edu',
      'https://identity.example.edu?tenant=north-campus',
      'https://identity.example.edu#fragment',
      'https://localhost',
      'https://vault.local',
    ]) {
      expect(() => definePlatformIntegrationRegistration({ ...base, endpoint }, now)).toThrow(TypeError);
    }
  });

  it('rejects inline secrets, traversal references and credential-like extra fields', () => {
    expect(() => definePlatformIntegrationRegistration({ ...base, secretReference: 'plain-secret-value' }, now)).toThrow(TypeError);
    expect(() => definePlatformIntegrationRegistration({ ...base, secretReference: 'secret://../escape' }, now)).toThrow(TypeError);
    expect(() => definePlatformIntegrationRegistration({ ...base, clientSecret: 'never-accept-this' } as never, now)).toThrow(TypeError);
  });

  it('requires explicit platform or tenant scope and unique bounded capabilities', () => {
    expect(() => definePlatformIntegrationRegistration({ ...base, scope: { kind: 'tenant', tenantId: null } } as never, now)).toThrow(TypeError);
    expect(() => definePlatformIntegrationRegistration({ ...base, scope: { kind: 'platform', tenantId: 'north-campus' } } as never, now)).toThrow(TypeError);
    expect(() => definePlatformIntegrationRegistration({ ...base, capabilities: ['identity:lookup', 'identity:lookup'] }, now)).toThrow(TypeError);
    expect(() => definePlatformIntegrationRegistration({ ...base, capabilities: ['*'] }, now)).toThrow(TypeError);
  });

  it('requires independent approval before a provider becomes active', () => {
    const active = {
      ...base,
      status: 'ACTIVE' as const,
      approverId: 'operator-2',
      approvedAt: '2026-12-21T11:30:00.000Z',
    };
    expect(definePlatformIntegrationRegistration(active, now).status).toBe('ACTIVE');
    expect(() => definePlatformIntegrationRegistration({ ...active, approverId: 'operator-1' }, now)).toThrow(TypeError);
    expect(() => definePlatformIntegrationRegistration({ ...active, approvedAt: undefined }, now)).toThrow(TypeError);
  });

  it('validates bounded revision metadata and chronology', () => {
    expect(() => definePlatformIntegrationRegistration({ ...base, revision: 0 }, now)).toThrow(TypeError);
    expect(() => definePlatformIntegrationRegistration({ ...base, changedAt: '2026-12-21T13:00:00.000Z' }, now)).toThrow(TypeError);
    expect(() => definePlatformIntegrationRegistration({ ...base, reason: 'short' }, now)).toThrow(TypeError);
  });

  it('allows only governed lifecycle transitions', () => {
    const approved = evaluatePlatformIntegrationTransition({
      currentStatus: 'DRAFT',
      requestedStatus: 'ACTIVE',
      actorId: 'operator-1',
      approverId: 'operator-2',
      approvedAt: '2026-12-21T11:30:00.000Z',
      changedAt: '2026-12-21T11:00:00.000Z',
      reason: 'Approve campus identity provider',
    }, now);
    expect(approved).toMatchObject({ allowed: true, to: 'ACTIVE' });
    expect(evaluatePlatformIntegrationTransition({
      currentStatus: 'DRAFT',
      requestedStatus: 'ACTIVE',
      actorId: 'operator-1',
      changedAt: '2026-12-21T11:00:00.000Z',
      reason: 'Activate without independent approval',
    }, now)).toMatchObject({ allowed: false, reason: 'INDEPENDENT_APPROVAL_REQUIRED' });
    expect(evaluatePlatformIntegrationTransition({
      currentStatus: 'RETIRED',
      requestedStatus: 'ACTIVE',
      actorId: 'operator-1',
      approverId: 'operator-2',
      approvedAt: '2026-12-21T11:30:00.000Z',
      changedAt: '2026-12-21T11:00:00.000Z',
      reason: 'Attempt to reactivate retired provider',
    }, now)).toMatchObject({ allowed: false, reason: 'TRANSITION_NOT_ALLOWED' });
  });
});
