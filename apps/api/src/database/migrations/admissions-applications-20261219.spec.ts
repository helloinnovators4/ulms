import type { Db } from 'mongodb';
import { applyAdmissionsSchemaMigration } from './admissions-applications-20261219';
import { applyTenantInstitutionalResourceMigration } from './tenant-institutional-resources-20261129';

describe('Admissions schema migration', () => {
  it('extends the verified tenant resource registry and creates strict tenant admissions/outbox collections', async () => {
    const collections = new Map<string, { options: Record<string, unknown> }>();
    const indexes = new Map<string, jest.Mock>();
    const db = {
      listCollections: jest.fn(({ name }: { name: string }) => ({
        next: async () => collections.get(name) ?? null
      })),
      createCollection: jest.fn(async (name: string, options: Record<string, unknown>) => {
        collections.set(name, { options });
      }),
      command: jest.fn(async (command: Record<string, unknown>) => {
        const name = String(command.collMod);
        const current = collections.get(name);
        if (!current) throw new Error('Collection missing');
        current.options = {
          ...current.options,
          validator: command.validator,
          validationLevel: command.validationLevel,
          validationAction: command.validationAction
        };
      }),
      collection: jest.fn((name: string) => {
        const createIndex = jest.fn().mockResolvedValue('index');
        indexes.set(name, createIndex);
        return { createIndex };
      })
    } as unknown as Db;

    await applyTenantInstitutionalResourceMigration(db);
    await applyAdmissionsSchemaMigration(db);

    const registry = collections.get('tenant_resource_registry');
    const registryValidator = registry?.options.validator as {
      $jsonSchema?: { properties?: { resourceType?: { enum?: string[] }; attributes?: { properties?: Record<string, unknown> } } }
    };
    expect(registryValidator.$jsonSchema?.properties?.resourceType?.enum).toContain('student');
    expect(registryValidator.$jsonSchema?.properties?.attributes?.properties).toHaveProperty('displayName');
    expect(registryValidator.$jsonSchema?.properties?.attributes?.properties).toHaveProperty('revision');
    for (const name of ['admissions_intakes', 'admission_applications', 'tenant_outbox_events']) {
      expect(collections.get(name)?.options.validationLevel).toBe('strict');
      expect(collections.get(name)?.options.validationAction).toBe('error');
    }
    expect(indexes.get('admissions_intakes')).toHaveBeenCalled();
    expect(indexes.get('admission_applications')).toHaveBeenCalled();
    expect(indexes.get('tenant_outbox_events')).toHaveBeenCalled();
  });
});
