import { Db } from 'mongodb';
import {
  applyTenantMembershipSchemaMigration,
  TENANT_MEMBERSHIP_MIGRATION_VERSION,
  TENANT_MEMBERSHIPS_COLLECTION,
} from './migrations/tenant-memberships-20261128';
import { runSchemaMigrations } from './schema-migration-runner';
import { TENANT_AUDIT_MIGRATION_VERSION } from './migrations/tenant-audit-events-20261128';
import { PLATFORM_AUDIT_MIGRATION_VERSION } from './migrations/platform-audit-events-20261128';
import { PLATFORM_MEMBERSHIP_FAILURE_MIGRATION_VERSION } from './migrations/platform-audit-membership-failure-20261129';
import { PLATFORM_ADMIN_AUDIT_MIGRATION_VERSION } from './migrations/platform-admin-audit-20261129';
import { PLATFORM_ADMIN_AUTHORIZATION_MIGRATION_VERSION } from './migrations/platform-admin-authorization-20261129';
import { PLATFORM_ADMIN_APPROVAL_LIFECYCLE_MIGRATION_VERSION } from './migrations/platform-admin-approval-lifecycle-20261129';
import { PLATFORM_ADMIN_GRANT_LIFECYCLE_MIGRATION_VERSION } from './migrations/platform-admin-grant-lifecycle-20261129';
import { PLATFORM_DEMO_DATA_MIGRATION_VERSION } from './migrations/platform-demo-data-governance-20261129';
import { PLATFORM_ADMIN_APPROVAL_AUDIT_MIGRATION_VERSION } from './migrations/platform-admin-approval-audit-coupling-20261129';
import { PLATFORM_ADMIN_GRANT_INVENTORY_MIGRATION_VERSION } from './migrations/platform-admin-grant-inventory-20261129';
import { TENANT_AUTHORIZATION_POLICY_MIGRATION_VERSION } from './migrations/tenant-authorization-policies-20261129';
import { PLATFORM_ADMIN_AUTHORIZATION_OUTCOME_MIGRATION_VERSION } from './migrations/platform-admin-authorization-outcomes-20261129';
import { TENANT_INSTITUTIONAL_RESOURCE_MIGRATION_VERSION } from './migrations/tenant-institutional-resources-20261129';
import { STUDENT_IDENTITY_LINK_MIGRATION_VERSION } from './migrations/student-identity-links-20261130';
import { STUDENT_IDENTITY_LINK_REVOCATION_MIGRATION_VERSION } from './migrations/student-identity-link-revocation-20261130';
import { STUDENT_IDENTITY_PROJECTION_MIGRATION_VERSION } from './migrations/student-identity-projection-20261130';
import { ACADEMIC_GRADEBOOK_MIGRATION_VERSION } from './migrations/academic-gradebook-20261130';
import { ACADEMIC_ROSTER_LOOKUP_MIGRATION_VERSION } from './migrations/academic-roster-lookup-20261130';
import { ACADEMIC_GRADING_SCHEME_MIGRATION_VERSION, GRADING_SCHEME_VALIDATOR } from './migrations/academic-grade-schemes-20261130';
import { ACADEMIC_GRADING_SCHEME_LIFECYCLE_MIGRATION_VERSION } from './migrations/academic-grading-scheme-lifecycle-20261130';
import { ACADEMIC_COURSE_RESULT_SNAPSHOT_MIGRATION_VERSION } from './migrations/academic-course-result-snapshots-20261130';
import { ACADEMIC_COURSE_RESULT_RELEASE_MIGRATION_VERSION } from './migrations/academic-course-result-release-20261130';
import { ACADEMIC_SNAPSHOT_STUDENT_PROVENANCE_MIGRATION_VERSION } from './migrations/academic-snapshot-student-provenance-20261130';
import { ACADEMIC_STUDENT_RESULT_HISTORY_INDEX_MIGRATION_VERSION } from './migrations/academic-student-result-history-index-20261130';
import { ACADEMIC_GRADE_WORKFLOW_MIGRATION_VERSION } from './migrations/academic-grade-workflow-20261130';
import { ADMISSIONS_SCHEMA_MIGRATION_VERSION } from './migrations/admissions-applications-20261219';
import { COMMUNICATIONS_NOTIFICATIONS_MIGRATION_VERSION } from './migrations/communications-notifications-20261219';
import { COMMUNICATIONS_PREFERENCES_MIGRATION_VERSION } from './migrations/communications-preferences-20261224';
import { PLATFORM_INTEGRATION_GOVERNANCE_MIGRATION_VERSION } from './migrations/platform-integration-governance-20261221';
import { GRADE_ASSESSMENT_VALIDATOR } from './migrations/academic-gradebook-20261130';
import { ACADEMIC_CALENDAR_MIGRATION_VERSION } from './migrations/academic-calendars-20261225';
import { ACADEMIC_GRADE_SCORE_HISTORY_MIGRATION_VERSION } from './migrations/academic-grade-score-history-20261227';
import { PLATFORM_CONFIGURATION_REGISTRY_MIGRATION_VERSION } from './migrations/platform-configuration-registry-20261229';
import { LIBRARY_CATALOG_MIGRATION_VERSION } from './migrations/library-catalog-20261231';
import { AI_AGENT_MIGRATION_VERSION } from './migrations/ai-agent-20261231';

function makeDatabase(options?: {
  collectionExists?: boolean;
  invalidMembership?: boolean;
  duplicates?: unknown[];
  alreadyApplied?: boolean;
}) {
  const history = {
    createIndex: jest.fn().mockResolvedValue('history-index'),
    findOne: jest.fn().mockImplementation(async () =>
      options?.alreadyApplied ? { version: TENANT_MEMBERSHIP_MIGRATION_VERSION } : null),
    insertOne: jest.fn().mockResolvedValue({ acknowledged: true }),
  };
  const memberships = {
    findOne: jest.fn().mockResolvedValue(options?.invalidMembership ? { _id: 'redacted' } : null),
    aggregate: jest.fn().mockReturnValue({
      toArray: jest.fn().mockResolvedValue(options?.duplicates ?? []),
      hasNext: jest.fn().mockResolvedValue(false),
    }),
    createIndex: jest.fn().mockResolvedValue('membership-index'),
  };
  let resourceRegistryValidator: unknown;
  let snapshotValidator: unknown;
  let releaseEventValidator: unknown;
  let releaseStateValidator: unknown;
  let studentIdentityLinkExists = options?.collectionExists ?? false;
  let studentIdentityLinkValidator: unknown;
  let admissionsIntakeValidator: unknown;
  let admissionApplicationValidator: unknown;
  let tenantOutboxValidator: unknown;
  let tenantNotificationsValidator: unknown;
  let tenantCommunicationPreferencesValidator: unknown;
  let academicCalendarValidator: unknown;
  let gradeScoreHistoryValidator: unknown;
  let platformConfigurationValidator: unknown;
  let libraryCatalogValidator: unknown;
  const db = {
    collection: jest.fn((name: string) => name === 'schema_migrations' ? history : memberships),
    listCollections: jest.fn(({ name }: { name: string }) => ({
      hasNext: jest.fn().mockImplementation(async () => name === 'tenant_student_identity_links' ? studentIdentityLinkExists : (options?.collectionExists ?? false)),
      next: jest.fn().mockImplementation(async () => {
        if (name === 'tenant_resource_registry') return resourceRegistryValidator ? { options: { validator: resourceRegistryValidator, validationLevel: 'strict', validationAction: 'error' } } : null;
        if (name === 'tenant_academic_calendars') return academicCalendarValidator ? { options: { validator: academicCalendarValidator, validationLevel: 'strict', validationAction: 'error' } } : null;
        if (name === 'tenant_authorization_policies' || name === 'tenant_grade_entries') return null;
        if (name === 'tenant_grading_schemes') return { options: { validator: GRADING_SCHEME_VALIDATOR, validationLevel: 'strict', validationAction: 'error' } };
        if (name === 'tenant_course_result_snapshots') return snapshotValidator ? { options: { validator: snapshotValidator, validationLevel: 'strict', validationAction: 'error' } } : null;
        if (name === 'tenant_course_result_release_events') return releaseEventValidator ? { options: { validator: releaseEventValidator, validationLevel: 'strict', validationAction: 'error' } } : null;
        if (name === 'tenant_course_result_release_state') return releaseStateValidator ? { options: { validator: releaseStateValidator, validationLevel: 'strict', validationAction: 'error' } } : null;
        if (name === 'tenant_student_identity_links') return studentIdentityLinkExists ? { options: { validator: studentIdentityLinkValidator, validationLevel: 'strict', validationAction: 'error' } } : null;
        if (name === 'admissions_intakes') return admissionsIntakeValidator ? { options: { validator: admissionsIntakeValidator, validationLevel: 'strict', validationAction: 'error' } } : null;
        if (name === 'admission_applications') return admissionApplicationValidator ? { options: { validator: admissionApplicationValidator, validationLevel: 'strict', validationAction: 'error' } } : null;
        if (name === 'tenant_outbox_events') return tenantOutboxValidator ? { options: { validator: tenantOutboxValidator, validationLevel: 'strict', validationAction: 'error' } } : null;
        if (name === 'tenant_notifications') return tenantNotificationsValidator ? { options: { validator: tenantNotificationsValidator, validationLevel: 'strict', validationAction: 'error' } } : null;
        if (name === 'tenant_communication_preferences') return tenantCommunicationPreferencesValidator ? { options: { validator: tenantCommunicationPreferencesValidator, validationLevel: 'strict', validationAction: 'error' } } : null;
        if (name === 'tenant_grade_assessments') return { options: { validator: GRADE_ASSESSMENT_VALIDATOR, validationLevel: 'strict', validationAction: 'error', name } };
        if (name === 'tenant_grade_score_history') return gradeScoreHistoryValidator ? { options: { validator: gradeScoreHistoryValidator, validationLevel: 'strict', validationAction: 'error' } } : null;
        if (name === 'platform_configurations') return platformConfigurationValidator ? { options: { validator: platformConfigurationValidator, validationLevel: 'strict', validationAction: 'error' } } : null;
        if (name === 'library_catalog') return libraryCatalogValidator ? { options: { validator: libraryCatalogValidator, validationLevel: 'strict', validationAction: 'error' } } : null;
        if (name.startsWith('ulms_ai_')) return null;
        return {
          options: {
            validator: {
              $jsonSchema: {
                required: ['actorId', 'permission', 'status', 'validFrom', 'validUntil'],
                properties: {
                  grantReference: { bsonType: 'string', minLength: 36, maxLength: 36 },
                  permission: { enum: ['audit.read', 'platform.action.approve'] },
                  outcome: { enum: ['SUCCESS', 'FAILURE'] },
                  status: { enum: ['ACTIVE', 'SUSPENDED', 'REVOKED', 'PENDING', 'APPROVED', 'CONSUMED', 'REJECTED', 'EXPIRED'] },
                  operation: { enum: ['audit.read', 'platform.admin_action'] },
                  targetType: { enum: ['audit', 'identity'] },
                },
                oneOf: [{
                  properties: {
                    action: { enum: ['platform.admin_action'] },
                    outcome: { enum: ['SUCCESS', 'FAILURE'] },
                  },
                }],
              },
            },
            validationLevel: 'strict',
            validationAction: 'error',
            name,
          },
        };
      }),
    })),
    createCollection: jest.fn().mockImplementation(async (name: string, options: { validator?: unknown }) => { if (name === 'tenant_resource_registry') resourceRegistryValidator = options.validator; if (name === 'tenant_course_result_snapshots') snapshotValidator = options.validator; if (name === 'tenant_course_result_release_events') releaseEventValidator = options.validator; if (name === 'tenant_course_result_release_state') releaseStateValidator = options.validator; if (name === 'tenant_student_identity_links') { studentIdentityLinkExists = true; studentIdentityLinkValidator = options.validator; } if (name === 'admissions_intakes') admissionsIntakeValidator = options.validator; if (name === 'admission_applications') admissionApplicationValidator = options.validator; if (name === 'tenant_outbox_events') tenantOutboxValidator = options.validator; if (name === 'tenant_notifications') tenantNotificationsValidator = options.validator; if (name === 'tenant_communication_preferences') tenantCommunicationPreferencesValidator = options.validator; if (name === 'tenant_academic_calendars') academicCalendarValidator = options.validator; if (name === 'tenant_grade_score_history') gradeScoreHistoryValidator = options.validator; if (name === 'platform_configurations') platformConfigurationValidator = options.validator; if (name === 'library_catalog') libraryCatalogValidator = options.validator; return {}; }),
    command: jest.fn().mockImplementation(async (command: { collMod?: string; validator?: unknown }) => { if (command.collMod === 'tenant_resource_registry') resourceRegistryValidator = command.validator; if (command.collMod === 'tenant_course_result_snapshots') snapshotValidator = command.validator; if (command.collMod === 'tenant_student_identity_links') studentIdentityLinkValidator = command.validator; return { ok: 1 }; }),
  } as unknown as Db;
  return { db, history, memberships };
}

describe('tenant membership schema migration', () => {
  it('creates a validated membership collection and tenant-safe unique indexes', async () => {
    const { db, memberships } = makeDatabase();
    const createCollection = (db as unknown as { createCollection: jest.Mock }).createCollection;
    const command = (db as unknown as { command: jest.Mock }).command;
    await applyTenantMembershipSchemaMigration(db);
    expect(createCollection).toHaveBeenCalledWith(
      TENANT_MEMBERSHIPS_COLLECTION,
      expect.objectContaining({
        validationLevel: 'strict',
        validationAction: 'error',
        validator: expect.objectContaining({ $jsonSchema: expect.any(Object) }),
      }),
    );
    expect(command).not.toHaveBeenCalled();
    expect(memberships.createIndex).toHaveBeenCalledTimes(3);
    expect(memberships.createIndex).toHaveBeenCalledWith(
      { tenantId: 1, membershipId: 1 },
      expect.objectContaining({ unique: true }),
    );
    expect(memberships.createIndex).toHaveBeenCalledWith(
      { tenantId: 1, actorId: 1 },
      expect.objectContaining({
        unique: true,
        partialFilterExpression: { status: 'ACTIVE' },
      }),
    );
  });

  it('validates existing records before applying strict collection validation', async () => {
    const { db, memberships } = makeDatabase({ collectionExists: true });
    const command = (db as unknown as { command: jest.Mock }).command;
    await applyTenantMembershipSchemaMigration(db);
    expect(memberships.findOne).toHaveBeenCalledWith({ $expr: expect.any(Object) });
    expect(command).toHaveBeenCalledWith(expect.objectContaining({
      collMod: TENANT_MEMBERSHIPS_COLLECTION,
      validationLevel: 'strict',
      validationAction: 'error',
    }));
  });

  it('blocks invalid legacy records before changing an existing collection', async () => {
    const { db, memberships } = makeDatabase({ collectionExists: true, invalidMembership: true });
    await expect(applyTenantMembershipSchemaMigration(db)).rejects.toThrow(
      'existing records violate the required membership schema',
    );
    expect((db as unknown as { command: jest.Mock }).command).not.toHaveBeenCalled();
    expect(memberships.createIndex).not.toHaveBeenCalled();
  });

  it('blocks duplicate active memberships before installing uniqueness constraints', async () => {
    const { db, memberships } = makeDatabase({
      collectionExists: true,
      duplicates: [{ _id: { tenantId: 'tenant-a', actorId: 'actor-1' }, count: 2 }],
    });
    await expect(applyTenantMembershipSchemaMigration(db)).rejects.toThrow(
      'duplicate active membership per tenant and actor',
    );
    expect(memberships.createIndex).not.toHaveBeenCalled();
  });

  it('blocks duplicate tenant-local membership identifiers before creating indexes', async () => {
    const { db, memberships } = makeDatabase({ collectionExists: true });
    memberships.aggregate
      .mockReturnValueOnce({ toArray: jest.fn().mockResolvedValue([]) })
      .mockReturnValueOnce({
        toArray: jest.fn().mockResolvedValue([
          { _id: { tenantId: 'tenant-a', membershipId: 'membership-1' }, count: 2 },
        ]),
      });
    await expect(applyTenantMembershipSchemaMigration(db)).rejects.toThrow(
      'duplicate membership identifier within a tenant',
    );
    expect(memberships.createIndex).not.toHaveBeenCalled();
  });

  it('does not record a failed migration as applied', async () => {
    const { db, history } = makeDatabase({ collectionExists: true, invalidMembership: true });
    await expect(runSchemaMigrations(db)).rejects.toThrow('existing records violate');
    expect(history.insertOne).not.toHaveBeenCalled();
  });

  it('records a migration only after successful application and skips recorded versions', async () => {
    const first = makeDatabase();
    await expect(runSchemaMigrations(first.db)).resolves.toEqual([
      TENANT_MEMBERSHIP_MIGRATION_VERSION,
      TENANT_AUDIT_MIGRATION_VERSION,
      PLATFORM_AUDIT_MIGRATION_VERSION,
      PLATFORM_MEMBERSHIP_FAILURE_MIGRATION_VERSION,
      PLATFORM_ADMIN_AUDIT_MIGRATION_VERSION,
      PLATFORM_ADMIN_AUTHORIZATION_MIGRATION_VERSION,
      PLATFORM_ADMIN_APPROVAL_LIFECYCLE_MIGRATION_VERSION,
      PLATFORM_ADMIN_GRANT_LIFECYCLE_MIGRATION_VERSION,
      PLATFORM_DEMO_DATA_MIGRATION_VERSION,
      PLATFORM_ADMIN_APPROVAL_AUDIT_MIGRATION_VERSION,
      PLATFORM_ADMIN_GRANT_INVENTORY_MIGRATION_VERSION,
      TENANT_AUTHORIZATION_POLICY_MIGRATION_VERSION,
      PLATFORM_ADMIN_AUTHORIZATION_OUTCOME_MIGRATION_VERSION,
      TENANT_INSTITUTIONAL_RESOURCE_MIGRATION_VERSION,
      STUDENT_IDENTITY_PROJECTION_MIGRATION_VERSION,
      ACADEMIC_GRADEBOOK_MIGRATION_VERSION,
      ACADEMIC_ROSTER_LOOKUP_MIGRATION_VERSION,
      ACADEMIC_GRADE_WORKFLOW_MIGRATION_VERSION,
      ACADEMIC_GRADING_SCHEME_MIGRATION_VERSION,
      ACADEMIC_GRADING_SCHEME_LIFECYCLE_MIGRATION_VERSION,
      ACADEMIC_COURSE_RESULT_SNAPSHOT_MIGRATION_VERSION,
      ACADEMIC_COURSE_RESULT_RELEASE_MIGRATION_VERSION,
      ACADEMIC_SNAPSHOT_STUDENT_PROVENANCE_MIGRATION_VERSION,
      ACADEMIC_STUDENT_RESULT_HISTORY_INDEX_MIGRATION_VERSION,
      STUDENT_IDENTITY_LINK_MIGRATION_VERSION,
      STUDENT_IDENTITY_LINK_REVOCATION_MIGRATION_VERSION,
      ADMISSIONS_SCHEMA_MIGRATION_VERSION,
      COMMUNICATIONS_NOTIFICATIONS_MIGRATION_VERSION,
      COMMUNICATIONS_PREFERENCES_MIGRATION_VERSION,
      PLATFORM_INTEGRATION_GOVERNANCE_MIGRATION_VERSION,
      PLATFORM_CONFIGURATION_REGISTRY_MIGRATION_VERSION,
      ACADEMIC_CALENDAR_MIGRATION_VERSION,
      ACADEMIC_GRADE_SCORE_HISTORY_MIGRATION_VERSION,
      LIBRARY_CATALOG_MIGRATION_VERSION,
      AI_AGENT_MIGRATION_VERSION,
    ]);
    expect(first.history.insertOne).toHaveBeenCalledWith({
      version: TENANT_MEMBERSHIP_MIGRATION_VERSION,
      appliedAt: expect.any(Date),
    });
    expect(first.history.insertOne).toHaveBeenCalledWith({
      version: TENANT_AUDIT_MIGRATION_VERSION,
      appliedAt: expect.any(Date),
    });
    expect(first.history.insertOne).toHaveBeenCalledWith({
      version: PLATFORM_AUDIT_MIGRATION_VERSION,
      appliedAt: expect.any(Date),
    });
    expect(first.history.insertOne).toHaveBeenCalledWith({
      version: PLATFORM_MEMBERSHIP_FAILURE_MIGRATION_VERSION,
      appliedAt: expect.any(Date),
    });
    expect(first.history.insertOne).toHaveBeenCalledWith({
      version: PLATFORM_ADMIN_AUDIT_MIGRATION_VERSION,
      appliedAt: expect.any(Date),
    });
    expect(first.history.insertOne).toHaveBeenCalledWith({
      version: PLATFORM_ADMIN_AUTHORIZATION_MIGRATION_VERSION,
      appliedAt: expect.any(Date),
    });
    expect(first.history.insertOne).toHaveBeenCalledWith({
      version: PLATFORM_ADMIN_APPROVAL_LIFECYCLE_MIGRATION_VERSION,
      appliedAt: expect.any(Date),
    });
    expect(first.history.insertOne).toHaveBeenCalledWith({
      version: PLATFORM_ADMIN_GRANT_LIFECYCLE_MIGRATION_VERSION,
      appliedAt: expect.any(Date),
    });

    expect(first.history.insertOne).toHaveBeenCalledWith({ version: PLATFORM_DEMO_DATA_MIGRATION_VERSION, appliedAt: expect.any(Date) });
    expect(first.history.insertOne).toHaveBeenCalledWith({ version: PLATFORM_ADMIN_APPROVAL_AUDIT_MIGRATION_VERSION, appliedAt: expect.any(Date) });
    expect(first.history.insertOne).toHaveBeenCalledWith({ version: PLATFORM_ADMIN_GRANT_INVENTORY_MIGRATION_VERSION, appliedAt: expect.any(Date) });

    const second = makeDatabase({ alreadyApplied: true });
    await expect(runSchemaMigrations(second.db)).resolves.toEqual([]);
    expect(second.memberships.createIndex).not.toHaveBeenCalled();
  });
});
