import { Db } from 'mongodb';
import { applyPlatformDemoDataMigration, PLATFORM_DEMO_DATA_MIGRATION_VERSION } from './platform-demo-data-governance-20261129';

describe('platform demo data migration', () => {
  const validator = () => ({ $jsonSchema: { properties: {
    permission: { enum: ['audit.read', 'platform.grant.manage'] },
    operation: { enum: ['audit.read', 'platform.admin_action'] },
    targetType: { enum: ['audit', 'identity'] },
  } } });
  const setup = (invalid?: string, existingDemo = false) => {
    const findOne = jest.fn().mockImplementation(async () => null);
    const createIndex = jest.fn().mockResolvedValue('index');
    const command = jest.fn().mockResolvedValue({ ok: 1 });
    const createCollection = jest.fn().mockResolvedValue({});
    const db = {
      listCollections: jest.fn(({ name }: { name: string }) => ({
        next: jest.fn().mockResolvedValue(name === 'platform_demo_datasets' && !existingDemo ? null : {
          options: name === 'platform_demo_datasets'
            ? { validator: { $jsonSchema: { properties: {} } }, validationLevel: 'strict', validationAction: 'error' }
            : { validator: validator(), validationLevel: 'strict', validationAction: 'error' },
        }),
      })),
      collection: jest.fn((name: string) => ({\n        findOne: jest.fn().mockImplementation(async () => invalid === name ? { _id: name } : null),\n        createIndex,\n      })),
      command, createCollection,
    } as unknown as Db;
    return { db, findOne, createIndex, command, createCollection };
  };

  it('adds demo permissions and operations and creates an isolated strict fixture collection', async () => {
    const state = setup();
    await applyPlatformDemoDataMigration(state.db);
    expect(PLATFORM_DEMO_DATA_MIGRATION_VERSION).toBe('202611290006');
    expect(state.createCollection).toHaveBeenCalledWith('platform_demo_datasets', expect.objectContaining({
      validationLevel: 'strict', validationAction: 'error',
    }));
    expect(state.command).toHaveBeenCalledTimes(3);
    expect(state.createIndex).toHaveBeenCalledWith({ datasetId: 1 }, expect.objectContaining({ unique: true }));
  });

  it('does not change any validator when legacy approval data fails preflight', async () => {
    const state = setup('platform_admin_approvals');
    await expect(applyPlatformDemoDataMigration(state.db)).rejects.toThrow('existing approval data fails preflight');
    expect(state.command).not.toHaveBeenCalled();
    expect(state.createCollection).not.toHaveBeenCalled();
  });
});
