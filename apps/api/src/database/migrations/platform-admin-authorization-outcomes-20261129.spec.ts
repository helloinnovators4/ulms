import { Db } from 'mongodb';
import { applyPlatformAdminAuthorizationOutcomeMigration, PLATFORM_ADMIN_AUTHORIZATION_OUTCOME_MIGRATION_VERSION } from './platform-admin-authorization-outcomes-20261129';

function makeDatabase(options?: { strict?: boolean; invalid?: boolean }) {
  const validator = {
    $jsonSchema: {
      properties: {
        outcome: { enum: ['SUCCESS', 'FAILURE'] },
      },
      oneOf: [{
        properties: {
          action: { enum: ['platform.admin_action'] },
          outcome: { enum: ['SUCCESS', 'FAILURE'] },
        },
      }],
    },
  };
  const events = { findOne: jest.fn().mockResolvedValue(options?.invalid ? { _id: 'bad' } : null) };
  const db = {
    listCollections: jest.fn(() => ({ next: jest.fn().mockResolvedValue({
      options: { validator, validationLevel: options?.strict === false ? 'moderate' : 'strict', validationAction: 'error' },
    }) })),
    collection: jest.fn(() => events),
    command: jest.fn().mockResolvedValue({ ok: 1 }),
  } as unknown as Db;
  return { db, events, validator };
}

describe('platform admin authorization outcome migration 202611290010', () => {
  it('extends only the platform-admin branch with DENIED and keeps strict validation', async () => {
    const { db, events } = makeDatabase();
    await applyPlatformAdminAuthorizationOutcomeMigration(db);
    expect(PLATFORM_ADMIN_AUTHORIZATION_OUTCOME_MIGRATION_VERSION).toBe('202611290010');
    expect(events.findOne).toHaveBeenCalledWith({ $nor: [{ $jsonSchema: expect.any(Object) }] });
    const command = (db as unknown as { command: jest.Mock }).command;
    const schema = command.mock.calls[0][0].validator.$jsonSchema;
    expect(schema.properties.outcome.enum).toContain('DENIED');
    expect(schema.oneOf[0].properties.outcome.enum).toEqual(['SUCCESS', 'FAILURE', 'DENIED']);
    expect(command).toHaveBeenCalledWith(expect.objectContaining({
      collMod: 'platform_audit_events', validationLevel: 'strict', validationAction: 'error',
    }));
  });

  it('rejects a non-strict existing audit collection before DDL', async () => {
    const { db } = makeDatabase({ strict: false });
    await expect(applyPlatformAdminAuthorizationOutcomeMigration(db)).rejects.toThrow('requires a strict platform audit validator');
    expect((db as unknown as { command: jest.Mock }).command).not.toHaveBeenCalled();
  });

  it('blocks legacy records that fail the expanded schema before DDL', async () => {
    const { db } = makeDatabase({ invalid: true });
    await expect(applyPlatformAdminAuthorizationOutcomeMigration(db)).rejects.toThrow('existing audit records fail preflight');
    expect((db as unknown as { command: jest.Mock }).command).not.toHaveBeenCalled();
  });
});
