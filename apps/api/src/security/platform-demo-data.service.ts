import { BadRequestException, Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { MongoDatabaseService } from '../database/mongo-database.service';
import { PlatformAdminAuthorizationService } from './platform-admin-authorization.service';
import { PlatformAdminApprovalService, VerifiedPlatformStepUpIdentity } from './platform-admin-approval.service';
import { PlatformAuditEventService } from './platform-audit-event.service';
import { PlatformAdminOperation } from './platform-audit-event.types';
import { DemoDataFixtureRecord } from '../testing/demo-data-fixtures';

export type DemoDataEnvironment = 'TEST' | 'SANDBOX';
export type DemoDataOperation = 'create' | 'enable' | 'disable' | 'hide' | 'unhide' | 'remove';

const OPERATION_BY_ACTION: Readonly<Record<DemoDataOperation, PlatformAdminOperation>> = {
  create: 'platform.demo_data.create',
  enable: 'platform.demo_data.enable',
  disable: 'platform.demo_data.disable',
  hide: 'platform.demo_data.hide',
  unhide: 'platform.demo_data.unhide',
  remove: 'platform.demo_data.remove',
};

export interface DemoDataDatasetInput {
  readonly datasetId: string;
  readonly name: string;
  readonly description: string;
  readonly environment: DemoDataEnvironment;
  readonly records: readonly DemoDataFixtureRecord[];
}

@Injectable()
export class PlatformDemoDataService {
  constructor(
    private readonly database: MongoDatabaseService,
    private readonly authorization: PlatformAdminAuthorizationService,
    private readonly approvals: PlatformAdminApprovalService,
    private readonly audit: PlatformAuditEventService,
  ) {}

  createDatasetReference(): string { return randomUUID(); }

  async listDatasets(administrator: VerifiedPlatformStepUpIdentity, now = new Date()) {
    const actor = this.actor(administrator);
    if (process.env.NODE_ENV === 'production' || !actor || !this.approvals.hasRecentMfa(administrator, now) ||
      !(await this.authorization.authorize({
        actorId: actor, operation: 'platform.demo_data.read', targetType: 'demo_dataset', targetId: 'inventory', now,
      }))) return [];
    const datasets = await this.database.listDemoDataDatasets();
    await this.audit.recordPlatformAdminAction({
      verifiedActorId: actor, operation: 'platform.demo_data.read', targetType: 'demo_dataset',
      targetId: 'inventory', outcome: 'SUCCESS',
    });
    return datasets;
  }


  async requestApproval(input: {
    requester: VerifiedPlatformStepUpIdentity;
    action: DemoDataOperation;
    datasetId: string;
    now?: Date;
  }): Promise<string | null> {
    const now = input.now ?? new Date();
    if (process.env.NODE_ENV === 'production' || !this.validDatasetId(input.datasetId) ||
      !Object.prototype.hasOwnProperty.call(OPERATION_BY_ACTION, input.action) || !this.approvals.hasRecentMfa(input.requester, now)) return null;
    return this.approvals.request({
      requester: input.requester,
      operation: OPERATION_BY_ACTION[input.action],
      targetType: 'demo_dataset',
      targetId: input.datasetId,
      now,
    });
  }

  async createDataset(input: {
    administrator: VerifiedPlatformStepUpIdentity;
    dataset: DemoDataDatasetInput;
    approvalId: string;
    now?: Date;
  }): Promise<boolean> {
    const now = input.now ?? new Date();
    const actor = this.actor(input.administrator);
    if (process.env.NODE_ENV === 'production' || !actor || !this.approvals.hasRecentMfa(input.administrator, now) ||
      !this.validDataset(input.dataset) || !(await this.authorize(actor, 'create', input.dataset.datasetId, input.approvalId, now))) return false;
    await this.database.createDemoDataDatasetWithAudit({
      dataset: {
        ...input.dataset,
        records: input.dataset.records.map(record => ({ ...record, attributes: { ...record.attributes } })),
        enabled: false,
        hidden: true,
        createdBy: actor,
        createdAt: now,
        updatedAt: now,
      },
      event: this.auditEvent(actor, 'platform.demo_data.create', input.dataset.datasetId, now),
    });
    return true;
  }

  async setEnabled(input: {
    administrator: VerifiedPlatformStepUpIdentity;
    datasetId: string;
    enabled: boolean;
    approvalId: string;
    now?: Date;
  }): Promise<boolean> {
    if (typeof input.enabled !== 'boolean') return false;
    return this.change(input, input.enabled ? 'enable' : 'disable', { enabled: input.enabled });
  }

  async setHidden(input: {
    administrator: VerifiedPlatformStepUpIdentity;
    datasetId: string;
    hidden: boolean;
    approvalId: string;
    now?: Date;
  }): Promise<boolean> {
    if (typeof input.hidden !== 'boolean') return false;
    return this.change(input, input.hidden ? 'hide' : 'unhide', { hidden: input.hidden });
  }

  async removeDataset(input: {
    administrator: VerifiedPlatformStepUpIdentity;
    datasetId: string;
    approvalId: string;
    now?: Date;
  }): Promise<boolean> {
    const now = input.now ?? new Date();
    const actor = this.actor(input.administrator);
    if (process.env.NODE_ENV === 'production' || !actor || !this.validDatasetId(input.datasetId) ||
      !this.approvals.hasRecentMfa(input.administrator, now) ||
      !(await this.authorize(actor, 'remove', input.datasetId, input.approvalId, now))) return false;
    return this.database.removeDemoDataDatasetWithAudit({
      datasetId: input.datasetId,
      actorId: actor,
      now,
      event: this.auditEvent(actor, 'platform.demo_data.remove', input.datasetId, now),
    });
  }

  private async change(
    input: { administrator: VerifiedPlatformStepUpIdentity; datasetId: string; approvalId: string; now?: Date },
    action: 'enable' | 'disable' | 'hide' | 'unhide',
    patch: { enabled?: boolean; hidden?: boolean },
  ): Promise<boolean> {
    const now = input.now ?? new Date();
    const actor = this.actor(input.administrator);
    if (process.env.NODE_ENV === 'production' || !actor || !this.validDatasetId(input.datasetId) ||
      !this.approvals.hasRecentMfa(input.administrator, now) ||
      !(await this.authorize(actor, action, input.datasetId, input.approvalId, now))) return false;
    return this.database.updateDemoDataDatasetWithAudit({
      datasetId: input.datasetId,
      actorId: actor,
      now,
      patch,
      event: this.auditEvent(actor, OPERATION_BY_ACTION[action], input.datasetId, now),
    });
  }

  private async authorize(
    actorId: string, action: DemoDataOperation, datasetId: string, approvalId: string, now: Date,
  ): Promise<boolean> {
    return this.authorization.authorize({
      actorId, operation: OPERATION_BY_ACTION[action], targetType: 'demo_dataset',
      targetId: datasetId, approvalId, now,
    });
  }

  private validDataset(dataset: DemoDataDatasetInput): boolean {
    return !!dataset && this.validDatasetId(dataset.datasetId) &&
      typeof dataset.name === 'string' && !!dataset.name.trim() && dataset.name.trim().length <= 120 &&
      typeof dataset.description === 'string' && dataset.description.length <= 500 &&
      (dataset.environment === 'TEST' || dataset.environment === 'SANDBOX') &&
      Array.isArray(dataset.records) && dataset.records.length > 0 && dataset.records.length <= 500 &&
      new Set(dataset.records.map(record => record?.fixtureId)).size === dataset.records.length &&
      dataset.records.every(record => record && typeof record.fixtureId === 'string' &&
        /^demo-[a-z0-9-]{2,59}$/.test(record.fixtureId) &&
        ['institution', 'student', 'course', 'enrolment'].includes(record.entityType) &&
        record.demoOnly === true && typeof record.displayName === 'string' &&
        !!record.displayName.trim() && record.displayName.length <= 160 &&
        record.attributes && typeof record.attributes === 'object' && !Array.isArray(record.attributes) &&
        Object.keys(record.attributes).every(key => !/(password|secret|token|phone|ssn|passport|medical|address)/i.test(key)) &&
        Object.entries(record.attributes).every(([key, value]) => key !== 'email' ||
          (typeof value === 'string' && /@example\.(invalid|test)$/.test(value))) &&
        Object.values(record.attributes).every(value =>
          ['string', 'number', 'boolean'].includes(typeof value) &&
          (typeof value !== 'string' || value.length <= 256) &&
          (typeof value !== 'number' || Number.isFinite(value)))) &&
      JSON.stringify(dataset.records).length <= 1024 * 1024;
  }

  private validDatasetId(value: string): boolean { return typeof value === 'string' && /^[0-9a-f-]{36}$/i.test(value); }
  private actor(identity: VerifiedPlatformStepUpIdentity | undefined): string | null {
    return identity && typeof identity.actorId === 'string' && !!identity.actorId.trim() && identity.actorId.length <= 256
      ? identity.actorId.trim() : null;
  }

  private auditEvent(actorId: string, operation: PlatformAdminOperation, datasetId: string, now: Date) {
    return this.audit.createPlatformAdminEvent({
      verifiedActorId: actorId, operation, targetType: 'demo_dataset', targetId: datasetId, occurredAt: now,
    });
  }
}
