export interface MongoPrivilege {
  resource?: {
    db?: string;
    collection?: string;
    anyResource?: boolean;
    cluster?: boolean;
  };
  actions?: string[];
}

export interface MongoAuthenticatedUser {
  user?: string;
  db?: string;
}

const FORBIDDEN_AUDIT_ACTIONS = new Set(['update', 'remove']);
const ALL_ACTIONS = new Set(['*', 'anyAction']);

function appliesToCollection(
  resource: MongoPrivilege['resource'],
  databaseName: string,
  collectionName: string,
): boolean {
  if (!resource) return false;
  if (resource.anyResource === true) return true;
  if (resource.cluster === true) return false;

  const databaseMatches = resource.db === databaseName || resource.db === '' || resource.db === '*';
  const collectionMatches =
    resource.collection === collectionName || resource.collection === '' || resource.collection === '*';

  return databaseMatches && collectionMatches;
}

function grantsAction(privilege: MongoPrivilege, action: string): boolean {
  const actions = Array.isArray(privilege.actions) ? privilege.actions : [];
  return actions.includes(action) || actions.some((candidate) => ALL_ACTIONS.has(candidate));
}

export interface AuditPrivilegeCheck {
  collection: 'tenant_audit_events' | 'platform_audit_events';
  insertAllowed: boolean;
  forbiddenActions: string[];
}

export function inspectAuditPrivileges(
  privileges: MongoPrivilege[],
  databaseName: string,
): AuditPrivilegeCheck[] {
  const collections = ['tenant_audit_events', 'platform_audit_events'] as const;
  return collections.map((collection) => {
    const applicable = privileges.filter((privilege) =>
      appliesToCollection(privilege.resource, databaseName, collection),
    );
    const insertAllowed = applicable.some((privilege) => grantsAction(privilege, 'insert'));
    const forbiddenActions = [...FORBIDDEN_AUDIT_ACTIONS].filter((action) =>
      applicable.some((privilege) => grantsAction(privilege, action)),
    );
    return { collection, insertAllowed, forbiddenActions };
  });
}

export function hasDistinctAuthenticatedPrincipals(
  runtimeUsers: MongoAuthenticatedUser[],
  migrationUsers: MongoAuthenticatedUser[],
): boolean {
  const identities = (users: MongoAuthenticatedUser[]) =>
    new Set(users
      .filter((user) => typeof user.user === 'string' && !!user.user && typeof user.db === 'string' && !!user.db)
      .map((user) => `${user.db}/${user.user}`));

  const runtime = identities(runtimeUsers);
  const migration = identities(migrationUsers);
  if (runtime.size === 0 || migration.size === 0) return false;
  return [...runtime].every((identity) => !migration.has(identity));
}
