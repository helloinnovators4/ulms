import { Db, Document, MongoServerError } from 'mongodb';
import { applyLibraryCatalogMigration, LIBRARY_CATALOG_MIGRATION_VERSION } from './migrations/library-catalog-20261231';
import { applyAiAgentMigration, AI_AGENT_MIGRATION_VERSION } from './migrations/ai-agent-20261231';
import { applyPlatformConfigurationRegistryMigration, PLATFORM_CONFIGURATION_REGISTRY_MIGRATION_VERSION } from './migrations/platform-configuration-registry-20261229';
import { applyAcademicGradeScoreHistoryMigration, ACADEMIC_GRADE_SCORE_HISTORY_MIGRATION_VERSION } from './migrations/academic-grade-score-history-20261227';
import { applyAcademicGradingSchemeMigration, ACADEMIC_GRADING_SCHEME_MIGRATION_VERSION } from './migrations/academic-grade-schemes-20261130';
import { applyAcademicGradingSchemeLifecycleMigration, ACADEMIC_GRADING_SCHEME_LIFECYCLE_MIGRATION_VERSION } from './migrations/academic-grading-scheme-lifecycle-20261130';
import { applyAcademicCourseResultSnapshotMigration, ACADEMIC_COURSE_RESULT_SNAPSHOT_MIGRATION_VERSION } from './migrations/academic-course-result-snapshots-20261130';
import { applyAcademicCourseResultReleaseMigration, ACADEMIC_COURSE_RESULT_RELEASE_MIGRATION_VERSION } from './migrations/academic-course-result-release-20261130';
import { applyAcademicSnapshotStudentProvenanceMigration, ACADEMIC_SNAPSHOT_STUDENT_PROVENANCE_MIGRATION_VERSION } from './migrations/academic-snapshot-student-provenance-20261130';
import { applyAcademicStudentResultHistoryIndexMigration, ACADEMIC_STUDENT_RESULT_HISTORY_INDEX_MIGRATION_VERSION } from './migrations/academic-student-result-history-index-20261130';
import { applyAcademicGradebookMigration, ACADEMIC_GRADEBOOK_MIGRATION_VERSION } from './migrations/academic-gradebook-20261130';
import { applyAcademicRosterLookupMigration, ACADEMIC_ROSTER_LOOKUP_MIGRATION_VERSION } from './migrations/academic-roster-lookup-20261130';
import { applyAcademicGradeWorkflowMigration, ACADEMIC_GRADE_WORKFLOW_MIGRATION_VERSION } from './migrations/academic-grade-workflow-20261130';
import { applyTenantInstitutionalResourceMigration, TENANT_INSTITUTIONAL_RESOURCE_MIGRATION_VERSION } from './migrations/tenant-institutional-resources-20261129';
import { applyStudentIdentityLinkMigration, STUDENT_IDENTITY_LINK_MIGRATION_VERSION } from './migrations/student-identity-links-20261130';
import { applyStudentIdentityLinkRevocationMigration, STUDENT_IDENTITY_LINK_REVOCATION_MIGRATION_VERSION } from './migrations/student-identity-link-revocation-20261130';
import { applyAdmissionsSchemaMigration, ADMISSIONS_SCHEMA_MIGRATION_VERSION } from './migrations/admissions-applications-20261219';
import { applyCommunicationsNotificationsMigration, COMMUNICATIONS_NOTIFICATIONS_MIGRATION_VERSION } from './migrations/communications-notifications-20261219';
import { applyCommunicationsPreferencesMigration, COMMUNICATIONS_PREFERENCES_MIGRATION_VERSION } from './migrations/communications-preferences-20261224';
import { applyPlatformIntegrationGovernanceMigration, PLATFORM_INTEGRATION_GOVERNANCE_MIGRATION_VERSION } from './migrations/platform-integration-governance-20261221';
import { applyAcademicCalendarMigration, ACADEMIC_CALENDAR_MIGRATION_VERSION } from './migrations/academic-calendars-20261225';
import { applyStudentIdentityProjectionMigration, STUDENT_IDENTITY_PROJECTION_MIGRATION_VERSION } from './migrations/student-identity-projection-20261130';
import { applyTenantAuthorizationPolicyMigration, TENANT_AUTHORIZATION_POLICY_MIGRATION_VERSION } from './migrations/tenant-authorization-policies-20261129';
import { applyPlatformAdminAuthorizationOutcomeMigration, PLATFORM_ADMIN_AUTHORIZATION_OUTCOME_MIGRATION_VERSION } from './migrations/platform-admin-authorization-outcomes-20261129';
import {
  applyTenantMembershipSchemaMigration,
  TENANT_MEMBERSHIP_MIGRATION_VERSION,
} from './migrations/tenant-memberships-20261128';
import {
  applyTenantAuditSchemaMigration,
  TENANT_AUDIT_MIGRATION_VERSION,
} from './migrations/tenant-audit-events-20261128';
import {
  applyPlatformAuditSchemaMigration,
  PLATFORM_AUDIT_MIGRATION_VERSION,
} from './migrations/platform-audit-events-20261128';
import {
  applyPlatformAdminAuditMigration,
  PLATFORM_ADMIN_AUDIT_MIGRATION_VERSION,
} from './migrations/platform-admin-audit-20261129';
import {
  applyPlatformAdminAuthorizationMigration,
  PLATFORM_ADMIN_AUTHORIZATION_MIGRATION_VERSION,
} from './migrations/platform-admin-authorization-20261129';
import {
  applyPlatformAdminApprovalLifecycleMigration,
  PLATFORM_ADMIN_APPROVAL_LIFECYCLE_MIGRATION_VERSION,
} from './migrations/platform-admin-approval-lifecycle-20261129';
import {
  applyPlatformAdminGrantLifecycleMigration,
  PLATFORM_ADMIN_GRANT_LIFECYCLE_MIGRATION_VERSION,
} from './migrations/platform-admin-grant-lifecycle-20261129';
import {
  applyPlatformMembershipFailureAuditMigration,
  PLATFORM_MEMBERSHIP_FAILURE_MIGRATION_VERSION,
} from './migrations/platform-audit-membership-failure-20261129';

import { applyPlatformDemoDataMigration, PLATFORM_DEMO_DATA_MIGRATION_VERSION } from './migrations/platform-demo-data-governance-20261129';
import { applyPlatformAdminApprovalAuditMigration, PLATFORM_ADMIN_APPROVAL_AUDIT_MIGRATION_VERSION } from './migrations/platform-admin-approval-audit-coupling-20261129';
import { applyPlatformAdminGrantInventoryMigration, PLATFORM_ADMIN_GRANT_INVENTORY_MIGRATION_VERSION } from './migrations/platform-admin-grant-inventory-20261129';

interface SchemaMigrationRecord extends Document {
  version: string;
  appliedAt: Date;
}

const MIGRATION_COLLECTION = 'schema_migrations';

export async function runSchemaMigrations(db: Db): Promise<string[]> {
  const history = db.collection<SchemaMigrationRecord>(MIGRATION_COLLECTION);
  await history.createIndex({ version: 1 }, {
    name: 'schema_migrations_version_unique',
    unique: true,
  });

  const applied: string[] = [];
  const migrations = [{
    version: TENANT_MEMBERSHIP_MIGRATION_VERSION,
    apply: () => applyTenantMembershipSchemaMigration(db),
  }, {
    version: TENANT_AUDIT_MIGRATION_VERSION,
    apply: () => applyTenantAuditSchemaMigration(db),
  }, {
    version: PLATFORM_AUDIT_MIGRATION_VERSION,
    apply: () => applyPlatformAuditSchemaMigration(db),
  }, {
    version: PLATFORM_MEMBERSHIP_FAILURE_MIGRATION_VERSION,
    apply: () => applyPlatformMembershipFailureAuditMigration(db),
  }, {
    version: PLATFORM_ADMIN_AUDIT_MIGRATION_VERSION,
    apply: () => applyPlatformAdminAuditMigration(db),
  }, {
    version: PLATFORM_ADMIN_AUTHORIZATION_MIGRATION_VERSION,
    apply: () => applyPlatformAdminAuthorizationMigration(db),
  }, {
    version: PLATFORM_ADMIN_APPROVAL_LIFECYCLE_MIGRATION_VERSION,
    apply: () => applyPlatformAdminApprovalLifecycleMigration(db),
  }, {
    version: PLATFORM_ADMIN_GRANT_LIFECYCLE_MIGRATION_VERSION,
    apply: () => applyPlatformAdminGrantLifecycleMigration(db),
  }, {
    version: PLATFORM_DEMO_DATA_MIGRATION_VERSION,
    apply: () => applyPlatformDemoDataMigration(db),
  }, {
    version: PLATFORM_ADMIN_APPROVAL_AUDIT_MIGRATION_VERSION,
    apply: () => applyPlatformAdminApprovalAuditMigration(db),
  }, {
    version: PLATFORM_ADMIN_GRANT_INVENTORY_MIGRATION_VERSION,
    apply: () => applyPlatformAdminGrantInventoryMigration(db),
  }, {
    version: TENANT_AUTHORIZATION_POLICY_MIGRATION_VERSION,
    apply: () => applyTenantAuthorizationPolicyMigration(db),
  }, {
    version: PLATFORM_ADMIN_AUTHORIZATION_OUTCOME_MIGRATION_VERSION,
    apply: () => applyPlatformAdminAuthorizationOutcomeMigration(db),
  }, {
    version: TENANT_INSTITUTIONAL_RESOURCE_MIGRATION_VERSION,
    apply: () => applyTenantInstitutionalResourceMigration(db),
  }, {
    version: STUDENT_IDENTITY_PROJECTION_MIGRATION_VERSION,
    apply: () => applyStudentIdentityProjectionMigration(db),
  }, {
    version: ACADEMIC_GRADEBOOK_MIGRATION_VERSION,
    apply: () => applyAcademicGradebookMigration(db),
  }, {
    version: ACADEMIC_ROSTER_LOOKUP_MIGRATION_VERSION,
    apply: () => applyAcademicRosterLookupMigration(db),
  }, {
    version: ACADEMIC_GRADE_WORKFLOW_MIGRATION_VERSION,
    apply: () => applyAcademicGradeWorkflowMigration(db),
  }, {
    version: ACADEMIC_GRADING_SCHEME_MIGRATION_VERSION,
    apply: () => applyAcademicGradingSchemeMigration(db),
  }, {
    version: ACADEMIC_GRADING_SCHEME_LIFECYCLE_MIGRATION_VERSION,
    apply: () => applyAcademicGradingSchemeLifecycleMigration(db),
  }, {
    version: ACADEMIC_COURSE_RESULT_SNAPSHOT_MIGRATION_VERSION,
    apply: () => applyAcademicCourseResultSnapshotMigration(db),
  }, {
    version: ACADEMIC_COURSE_RESULT_RELEASE_MIGRATION_VERSION,
    apply: () => applyAcademicCourseResultReleaseMigration(db),
  }, {
    version: ACADEMIC_SNAPSHOT_STUDENT_PROVENANCE_MIGRATION_VERSION,
    apply: () => applyAcademicSnapshotStudentProvenanceMigration(db),
  }, {
    version: ACADEMIC_STUDENT_RESULT_HISTORY_INDEX_MIGRATION_VERSION,
    apply: () => applyAcademicStudentResultHistoryIndexMigration(db),
  }, {
    version: STUDENT_IDENTITY_LINK_MIGRATION_VERSION,
    apply: () => applyStudentIdentityLinkMigration(db),
  }, {
    version: STUDENT_IDENTITY_LINK_REVOCATION_MIGRATION_VERSION,
    apply: () => applyStudentIdentityLinkRevocationMigration(db),
  }, {
    version: ADMISSIONS_SCHEMA_MIGRATION_VERSION,
    apply: () => applyAdmissionsSchemaMigration(db),
  }, {
    version: COMMUNICATIONS_NOTIFICATIONS_MIGRATION_VERSION,
    apply: () => applyCommunicationsNotificationsMigration(db),
  }, {
    version: COMMUNICATIONS_PREFERENCES_MIGRATION_VERSION,
    apply: () => applyCommunicationsPreferencesMigration(db),
  }, {
    version: PLATFORM_INTEGRATION_GOVERNANCE_MIGRATION_VERSION,
    apply: () => applyPlatformIntegrationGovernanceMigration(db),
  }, {
    version: PLATFORM_CONFIGURATION_REGISTRY_MIGRATION_VERSION,
    apply: () => applyPlatformConfigurationRegistryMigration(db),
  }, {
    version: ACADEMIC_CALENDAR_MIGRATION_VERSION,
    apply: () => applyAcademicCalendarMigration(db),
  }, {
    version: ACADEMIC_GRADE_SCORE_HISTORY_MIGRATION_VERSION,
    apply: () => applyAcademicGradeScoreHistoryMigration(db),
  }, {
    version: LIBRARY_CATALOG_MIGRATION_VERSION,
    apply: () => applyLibraryCatalogMigration(db),
  }, {
    version: AI_AGENT_MIGRATION_VERSION,
    apply: () => applyAiAgentMigration(db),
  }];

  for (const migration of migrations) {
    if (await history.findOne({ version: migration.version })) continue;
    await migration.apply();
    try {
      await history.insertOne({ version: migration.version, appliedAt: new Date() });
    } catch (error) {
      if (!(error instanceof MongoServerError) || error.code !== 11000) throw error;
      // A concurrent runner may have recorded the same idempotent migration.
      if (!(await history.findOne({ version: migration.version }))) throw error;
    }
    applied.push(migration.version);
  }

  return applied;
}
