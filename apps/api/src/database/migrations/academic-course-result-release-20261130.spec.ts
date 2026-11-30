import { Db } from 'mongodb';
import {
  ACADEMIC_COURSE_RESULT_RELEASE_MIGRATION_VERSION,
  applyAcademicCourseResultReleaseMigration,
  COURSE_RESULT_RELEASE_EVENT_VALIDATOR,
  COURSE_RESULT_RELEASE_STATE_VALIDATOR,
} from './academic-course-result-release-20261130';

describe('academic course result release migration', () => {
  it('creates strict append-only event and current-state collections with tenant-scoped indexes', async () => {
    const createCollection = jest.fn().mockResolvedValue({});
    const createIndex = jest.fn().mockResolvedValue('index');
    const db = {
      listCollections: jest.fn(() => ({ next: jest.fn().mockResolvedValue(null) })),
      createCollection,
      collection: jest.fn(() => ({ createIndex })),
    } as unknown as Db;
    await applyAcademicCourseResultReleaseMigration(db);
    expect(ACADEMIC_COURSE_RESULT_RELEASE_MIGRATION_VERSION).toBe('202611300007');
    expect(createCollection).toHaveBeenNthCalledWith(1, 'tenant_course_result_release_events', {
      validator: COURSE_RESULT_RELEASE_EVENT_VALIDATOR, validationLevel: 'strict', validationAction: 'error',
    });
    expect(createCollection).toHaveBeenNthCalledWith(2, 'tenant_course_result_release_state', {
      validator: COURSE_RESULT_RELEASE_STATE_VALIDATOR, validationLevel: 'strict', validationAction: 'error',
    });
    expect(createIndex).toHaveBeenCalledTimes(4);
  });

  it('accepts already-installed exact strict validators and remains idempotent', async () => {
    const validators = [COURSE_RESULT_RELEASE_EVENT_VALIDATOR, COURSE_RESULT_RELEASE_STATE_VALIDATOR];
    let index = 0;
    const createIndex = jest.fn().mockResolvedValue('index');
    const db = {
      listCollections: jest.fn(() => ({
        next: jest.fn().mockImplementation(async () => ({
          options: { validator: validators[index++], validationLevel: 'strict', validationAction: 'error' },
        })),
      })),
      createCollection: jest.fn(),
      collection: jest.fn(() => ({ createIndex })),
    } as unknown as Db;
    await applyAcademicCourseResultReleaseMigration(db);
    expect(db.createCollection).not.toHaveBeenCalled();
    expect(createIndex).toHaveBeenCalledTimes(4);
  });

  it('rejects weakened or unexpected existing validators', async () => {
    const db = {
      listCollections: jest.fn(() => ({
        next: jest.fn().mockResolvedValue({
          options: { validator: { $jsonSchema: { bsonType: 'object' } }, validationLevel: 'strict', validationAction: 'error' },
        }),
      })),
      createCollection: jest.fn(),
      collection: jest.fn(),
    } as unknown as Db;
    await expect(applyAcademicCourseResultReleaseMigration(db)).rejects.toThrow('exact strict validator');
    expect(db.collection).not.toHaveBeenCalled();
  });
});
