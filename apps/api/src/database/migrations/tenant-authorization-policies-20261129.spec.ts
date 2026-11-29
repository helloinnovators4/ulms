import { Db } from 'mongodb';
import { applyTenantAuthorizationPolicyMigration, TENANT_AUTHORIZATION_POLICY_MIGRATION_VERSION } from './tenant-authorization-policies-20261129';

describe('tenant authorization policy migration', () => {
  it('creates a strict tenant-scoped policy collection and bounded lookup indexes', async () => {
    const createCollection = jest.fn().mockResolvedValue({});
    const createIndex = jest.fn().mockResolvedValue('index');
    const db = {
      listCollections: jest.fn(() => ({ next: jest.fn().mockResolvedValue(null) })),
      createCollection,
      collection: jest.fn(() => ({ createIndex })),
    } as unknown as Db;
    await applyTenantAuthorizationPolicyMigration(db);
    expect(TENANT_AUTHORIZATION_POLICY_MIGRATION_VERSION).toBe('202611290009');
    expect(createCollection).toHaveBeenCalledWith('tenant_authorization_policies', expect.objectContaining({
      validationLevel: 'strict', validationAction: 'error',
      validator: expect.objectContaining({ $jsonSchema: expect.objectContaining({
        required: expect.arrayContaining(['tenantId', 'effect', 'action', 'resourceType', 'status', 'validFrom', 'validUntil']),
      }) }),
    }));
    expect(createIndex).toHaveBeenCalledTimes(2);
    expect(createIndex).toHaveBeenNthCalledWith(1,
      { tenantId: 1, action: 1, resourceType: 1, status: 1, validFrom: 1, validUntil: 1 },
      { name: 'tenant_authorization_policy_lookup' });
    expect(createIndex).toHaveBeenNthCalledWith(2, { tenantId: 1, id: 1 },
      { name: 'tenant_authorization_policy_id_unique', unique: true });
  });
  it('rejects an existing policy collection with a weaker but nominally strict validator', async () => {
    const db = {
      listCollections: jest.fn(() => ({ next: jest.fn().mockResolvedValue({ options: { validator: { $jsonSchema: { bsonType: 'object' } }, validationLevel: 'strict', validationAction: 'error' } }) })),
      createCollection: jest.fn(),
      collection: jest.fn(),
    } as unknown as Db;
    await expect(applyTenantAuthorizationPolicyMigration(db)).rejects.toThrow('requires the exact strict policy validator');
    expect(db.createCollection).not.toHaveBeenCalled();
  });
  it('accepts only an existing collection with the exact strict policy validator', async () => {
    const createCollection = jest.fn().mockResolvedValue({});
    const createIndex = jest.fn().mockResolvedValue('index');
    const firstDb = {
      listCollections: jest.fn(() => ({ next: jest.fn().mockResolvedValue(null) })),
      createCollection,
      collection: jest.fn(() => ({ createIndex })),
    } as unknown as Db;
    await applyTenantAuthorizationPolicyMigration(firstDb);
    const validator = createCollection.mock.calls[0][1].validator;
    const secondCreateCollection = jest.fn();
    const secondCreateIndex = jest.fn().mockResolvedValue('index');
    const existingDb = {
      listCollections: jest.fn(() => ({ next: jest.fn().mockResolvedValue({
        options: { validator, validationLevel: 'strict', validationAction: 'error' },
      }) })),
      createCollection: secondCreateCollection,
      collection: jest.fn(() => ({ createIndex: secondCreateIndex })),
    } as unknown as Db;
    await applyTenantAuthorizationPolicyMigration(existingDb);
    expect(secondCreateCollection).not.toHaveBeenCalled();
    expect(secondCreateIndex).toHaveBeenCalledTimes(2);
  });

});
