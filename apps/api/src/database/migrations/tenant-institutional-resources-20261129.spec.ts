import { Db } from 'mongodb';
import {
  applyTenantInstitutionalResourceMigration,
  TENANT_INSTITUTIONAL_RESOURCE_MIGRATION_VERSION,
} from './tenant-institutional-resources-20261129';

describe('tenant institutional resource migration', () => {
  it('creates an exact strict tenant resource registry and bounded indexes', async () => {
    const createCollection = jest.fn().mockResolvedValue({});
    const createIndex = jest.fn().mockResolvedValue('index');
    const db = {
      listCollections: jest.fn(() => ({ next: jest.fn().mockResolvedValue(null) })),
      createCollection,
      collection: jest.fn(() => ({ createIndex })),
    } as unknown as Db;
    await applyTenantInstitutionalResourceMigration(db);
    expect(TENANT_INSTITUTIONAL_RESOURCE_MIGRATION_VERSION).toBe('202611290011');
    expect(createCollection).toHaveBeenCalledWith('tenant_resource_registry', expect.objectContaining({
      validationLevel: 'strict',
      validationAction: 'error',
      validator: expect.objectContaining({ $jsonSchema: expect.objectContaining({
        required: ['tenantId', 'resourceId', 'resourceType', 'status', 'attributes'],
      }) }),
    }));
    expect(createIndex).toHaveBeenNthCalledWith(1, { tenantId: 1, resourceId: 1 },
      { name: 'tenant_resource_registry_id_unique', unique: true });
    expect(createIndex).toHaveBeenNthCalledWith(2, { tenantId: 1, resourceType: 1, status: 1, resourceId: 1 },
      { name: 'tenant_resource_registry_lookup' });
  });

  it('rejects an existing registry with a weaker strict validator', async () => {
    const db = {
      listCollections: jest.fn(() => ({ next: jest.fn().mockResolvedValue({
        options: { validator: { $jsonSchema: { bsonType: 'object' } }, validationLevel: 'strict', validationAction: 'error' },
      }) })),
      createCollection: jest.fn(),
      collection: jest.fn(),
    } as unknown as Db;
    await expect(applyTenantInstitutionalResourceMigration(db)).rejects.toThrow(
      'requires the exact strict resource validator',
    );
    expect(db.createCollection).not.toHaveBeenCalled();
  });
});
