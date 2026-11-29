import {
  hasDistinctAuthenticatedPrincipals,
  inspectAuditPrivileges,
  MongoPrivilege,
} from './mongo-audit-privilege-policy';

describe('inspectAuditPrivileges', () => {
  it('accepts insert-only privileges scoped to each audit collection', () => {
    const privileges: MongoPrivilege[] = [
      { resource: { db: 'ulms', collection: 'tenant_audit_events' }, actions: ['insert'] },
      { resource: { db: 'ulms', collection: 'platform_audit_events' }, actions: ['insert'] },
    ];

    expect(inspectAuditPrivileges(privileges, 'ulms')).toEqual([
      { collection: 'tenant_audit_events', insertAllowed: true, forbiddenActions: [] },
      { collection: 'platform_audit_events', insertAllowed: true, forbiddenActions: [] },
    ]);
  });

  it('rejects direct update or remove privileges on either audit collection', () => {
    const privileges: MongoPrivilege[] = [
      { resource: { db: 'ulms', collection: 'tenant_audit_events' }, actions: ['insert', 'update'] },
      { resource: { db: 'ulms', collection: 'platform_audit_events' }, actions: ['insert', 'remove'] },
    ];

    expect(inspectAuditPrivileges(privileges, 'ulms').map((item) => item.forbiddenActions)).toEqual([
      ['update'],
      ['remove'],
    ]);
  });

  it('detects inherited database-wide and all-resource grants', () => {
    const databaseWide: MongoPrivilege[] = [
      { resource: { db: 'ulms', collection: '' }, actions: ['insert', 'update'] },
    ];
    const allResource: MongoPrivilege[] = [
      { resource: { anyResource: true }, actions: ['remove'] },
    ];

    expect(inspectAuditPrivileges(databaseWide, 'ulms')[0].forbiddenActions).toContain('update');
    expect(inspectAuditPrivileges(allResource, 'ulms')[1].forbiddenActions).toContain('remove');
  });

  it('does not confuse privileges on another database or collection with audit access', () => {
    const privileges: MongoPrivilege[] = [
      { resource: { db: 'other', collection: '' }, actions: ['update', 'remove'] },
      { resource: { db: 'ulms', collection: 'tenant_memberships' }, actions: ['update'] },
    ];

    expect(inspectAuditPrivileges(privileges, 'ulms')).toEqual([
      { collection: 'tenant_audit_events', insertAllowed: false, forbiddenActions: [] },
      { collection: 'platform_audit_events', insertAllowed: false, forbiddenActions: [] },
    ]);
  });

  it('treats wildcard actions as granting forbidden actions', () => {
    const privileges: MongoPrivilege[] = [
      { resource: { db: 'ulms', collection: 'tenant_audit_events' }, actions: ['*'] },
    ];

    expect(inspectAuditPrivileges(privileges, 'ulms')[0].forbiddenActions).toEqual(['update', 'remove']);
  });
});

describe('hasDistinctAuthenticatedPrincipals', () => {
  it('requires non-empty, different authenticated database principals', () => {
    expect(hasDistinctAuthenticatedPrincipals(
      [{ user: 'ulms-runtime', db: 'admin' }],
      [{ user: 'ulms-migrator', db: 'admin' }],
    )).toBe(true);
    expect(hasDistinctAuthenticatedPrincipals(
      [{ user: 'ulms-runtime', db: 'admin' }],
      [{ user: 'ulms-runtime', db: 'admin' }],
    )).toBe(false);
    expect(hasDistinctAuthenticatedPrincipals([], [{ user: 'ulms-migrator', db: 'admin' }])).toBe(false);
    expect(hasDistinctAuthenticatedPrincipals(
      [{ user: 'ulms-runtime', db: 'admin' }, { user: 'shared-user', db: 'admin' }],
      [{ user: 'shared-user', db: 'admin' }],
    )).toBe(false);
  });
});
