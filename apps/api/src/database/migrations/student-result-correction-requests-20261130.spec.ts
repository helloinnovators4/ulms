import { Db } from 'mongodb';
import {
  applyStudentResultCorrectionRequestMigration,
  STUDENT_RESULT_CORRECTION_REQUEST_MIGRATION_VERSION,
  STUDENT_RESULT_CORRECTION_REQUESTS_COLLECTION,
  STUDENT_RESULT_CORRECTION_REQUEST_VALIDATOR,
} from './student-result-correction-requests-20261130';

describe('student result-correction request migration', () => {
  it('creates strict tenant-scoped append-only request storage and indexes', async () => {
    const collection = { createIndex: jest.fn().mockResolvedValue('index') };
    const db = {
      listCollections: jest.fn(() => ({ hasNext: jest.fn().mockResolvedValue(false) })),
      createCollection: jest.fn().mockResolvedValue({}),
      collection: jest.fn(() => collection),
    } as unknown as Db;
    await applyStudentResultCorrectionRequestMigration(db);
    expect(STUDENT_RESULT_CORRECTION_REQUEST_MIGRATION_VERSION).toBe('202611300011');
    expect(db.createCollection).toHaveBeenCalledWith(STUDENT_RESULT_CORRECTION_REQUESTS_COLLECTION,
      expect.objectContaining({ validator: STUDENT_RESULT_CORRECTION_REQUEST_VALIDATOR,
        validationLevel: 'strict', validationAction: 'error' }));
    expect(collection.createIndex).toHaveBeenCalledTimes(3);
    expect(collection.createIndex).toHaveBeenCalledWith({ tenantId: 1, requestId: 1 },
      expect.objectContaining({ unique: true }));
    expect(collection.createIndex).toHaveBeenCalledWith({ tenantId: 1, studentResourceId: 1, idempotencyKey: 1 },
      expect.objectContaining({ unique: true }));
  });

  it('preflights existing request records before tightening validation', async () => {
    const collection = {
      findOne: jest.fn().mockResolvedValue(null),
      aggregate: jest.fn(() => ({ toArray: jest.fn().mockResolvedValue([]) })),
      createIndex: jest.fn().mockResolvedValue('index'),
    };
    const db = {
      listCollections: jest.fn(() => ({ hasNext: jest.fn().mockResolvedValue(true) })),
      collection: jest.fn(() => collection),
      command: jest.fn().mockResolvedValue({ ok: 1 }),
    } as unknown as Db;
    await applyStudentResultCorrectionRequestMigration(db);
    expect(collection.findOne).toHaveBeenCalledWith({ $expr: { $not: [expect.any(Object)] } });
    expect(db.command).toHaveBeenCalledWith(expect.objectContaining({
      collMod: STUDENT_RESULT_CORRECTION_REQUESTS_COLLECTION,
      validationLevel: 'strict', validationAction: 'error',
    }));
  });

  it('blocks invalid existing records without applying strict validation', async () => {
    const collection = {
      findOne: jest.fn().mockResolvedValue({ _id: 'invalid' }),
      aggregate: jest.fn(),
      createIndex: jest.fn(),
    };
    const db = {
      listCollections: jest.fn(() => ({ hasNext: jest.fn().mockResolvedValue(true) })),
      collection: jest.fn(() => collection),
      command: jest.fn(),
    } as unknown as Db;
    await expect(applyStudentResultCorrectionRequestMigration(db)).rejects.toThrow('existing records violate');
    expect(db.command).not.toHaveBeenCalled();
    expect(collection.createIndex).not.toHaveBeenCalled();
  });
});
