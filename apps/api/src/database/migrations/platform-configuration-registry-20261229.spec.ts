import { Db } from 'mongodb';
import {
  applyPlatformConfigurationRegistryMigration,
  PLATFORM_CONFIGURATION_REGISTRY_MIGRATION_VERSION,
  PLATFORM_CONFIGURATION_COLLECTION,
  PLATFORM_CONFIGURATION_VALIDATOR,
} from './platform-configuration-registry-20261229';

describe('platform configuration registry schema migration', () => {
  const auditFoundation = {
    options: {
      validator: { $jsonSchema: { bsonType: 'object' } },
      validationLevel: 'strict',
      validationAction: 'error',
    },
  };

  function database(existingConfiguration?: { options: Record<string, unknown> }) {
    const collections = new Map<string, { options?: Record<string, unknown> }>();
    collections.set('platform_audit_events', auditFoundation);
    if (existingConfiguration) collections.set(PLATFORM_CONFIGURATION_COLLECTION, existingConfiguration);
    const indexes: Array<{ keys: Record<string, number>; options: Record<string, unknown> }> = [];
    const db = {
      listCollections: jest.fn(({ name }: { name: string }) => ({
        next: async () => collections.get(name) ?? null,
      })),
      createCollection: jest.fn(async (name: string, options: Record<string, unknown>) => {
        collections.set(name, { options });
      }),
      collection: jest.fn(() => ({
        createIndex: async (keys: Record<string, number>, options: Record<string, unknown>) => {
          indexes.push({ keys, options });
        },
      })),
    } as unknown as Db;
    return { db, collections, indexes };
  }

  it('creates a strict scoped version registry with revision, current and history indexes', async () => {
    const { db, collections, indexes } = database();
    await applyPlatformConfigurationRegistryMigration(db);
    expect(PLATFORM_CONFIGURATION_REGISTRY_MIGRATION_VERSION).toBe('202612290002');
    expect((PLATFORM_CONFIGURATION_VALIDATOR.$jsonSchema as { properties: { revision: { maximum: number } } }).properties.revision.maximum).toBe(2_147_483_647);
    expect(collections.get(PLATFORM_CONFIGURATION_COLLECTION)?.options).toEqual(expect.objectContaining({
      validator: PLATFORM_CONFIGURATION_VALIDATOR,
      validationLevel: 'strict',
      validationAction: 'error',
    }));
    expect(indexes).toHaveLength(3);
    expect(indexes[0].options).toEqual(expect.objectContaining({
      name: 'platform_configuration_revision_unique',
      unique: true,
    }));
    expect(indexes[1].options).toEqual(expect.objectContaining({
      name: 'platform_configuration_current_unique',
      unique: true,
      partialFilterExpression: { isCurrent: true },
    }));
    expect(indexes[2].options.name).toBe('platform_configuration_history');
  });

  it('requires the strict platform audit foundation before creating the registry', async () => {
    const { db, collections } = database();
    collections.delete('platform_audit_events');
    await expect(applyPlatformConfigurationRegistryMigration(db)).rejects.toThrow(
      'strict platform audit foundation first',
    );
    expect((db as unknown as { createCollection: jest.Mock }).createCollection).not.toHaveBeenCalled();
  });

  it('fails closed on existing validator drift without creating indexes', async () => {
    const { db, indexes } = database({
      options: {
        validator: { $jsonSchema: { bsonType: 'object' } },
        validationLevel: 'strict',
        validationAction: 'error',
      },
    });
    await expect(applyPlatformConfigurationRegistryMigration(db)).rejects.toThrow(
      'exact strict configuration validator',
    );
    expect(indexes).toHaveLength(0);
  });
});
