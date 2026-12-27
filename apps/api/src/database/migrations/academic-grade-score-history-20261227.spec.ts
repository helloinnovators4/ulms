import { Db } from 'mongodb';
import {
  applyAcademicGradeScoreHistoryMigration,
  GRADE_SCORE_HISTORY_VALIDATOR,
} from './academic-grade-score-history-20261227';

describe('academic grade score history migration', () => {
  const collections = new Map<string, { options?: Record<string, unknown> }>();
  const indexes: Array<{ collection: string; keys: Record<string, number>; options: Record<string, unknown> }> = [];
  const db = {
    listCollections: jest.fn((filter: { name: string }) => ({
      next: async () => collections.get(filter.name) ?? null,
    })),
    createCollection: jest.fn(async (name: string, options: Record<string, unknown>) => {
      collections.set(name, { options });
    }),
    collection: jest.fn((name: string) => ({
      createIndex: async (keys: Record<string, number>, options: Record<string, unknown>) => {
        indexes.push({ collection: name, keys, options });
      },
    })),
  } as unknown as Db;

  beforeEach(() => {
    collections.clear();
    indexes.length = 0;
    jest.clearAllMocks();
  });

  it('creates a strict tenant-owned immutable history collection and unique revision index', async () => {
    await applyAcademicGradeScoreHistoryMigration(db);
    expect(collections.get('tenant_grade_score_history')?.options).toMatchObject({
      validator: GRADE_SCORE_HISTORY_VALIDATOR,
      validationLevel: 'strict',
      validationAction: 'error',
    });
    expect(indexes).toHaveLength(2);
    expect(indexes).toContainEqual(expect.objectContaining({
      collection: 'tenant_grade_score_history',
      options: expect.objectContaining({ unique: true, name: 'tenant_grade_score_history_revision_unique' }),
    }));
  });

  it('is idempotent for the exact approved validator and fails closed on validator drift', async () => {
    collections.set('tenant_grade_score_history', {
      options: { validator: GRADE_SCORE_HISTORY_VALIDATOR, validationLevel: 'strict', validationAction: 'error' },
    });
    await expect(applyAcademicGradeScoreHistoryMigration(db)).resolves.toBeUndefined();
    collections.set('tenant_grade_score_history', {
      options: { validator: {}, validationLevel: 'strict', validationAction: 'error' },
    });
    await expect(applyAcademicGradeScoreHistoryMigration(db)).rejects.toThrow('exact strict validator');
  });
});
