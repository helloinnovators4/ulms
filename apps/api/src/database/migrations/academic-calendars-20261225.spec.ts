import { Db } from 'mongodb';
import { ACADEMIC_CALENDAR_MIGRATION_VERSION, ACADEMIC_CALENDAR_VALIDATOR, applyAcademicCalendarMigration } from './academic-calendars-20261225';

describe('academic calendar schema migration', () => {
  const collections = new Map<string, { options?: Record<string, unknown> }>();
  const indexes: Array<{ name: string; keys: Record<string, number>; options: Record<string, unknown> }> = [];
  const db = {
    listCollections: jest.fn(({ name }: { name: string }) => ({ next: async () => collections.get(name) ?? null })),
    createCollection: jest.fn(async (name: string, options: Record<string, unknown>) => { collections.set(name, { options }); }),
    collection: jest.fn((name: string) => ({
      createIndex: async (keys: Record<string, number>, options: Record<string, unknown>) => { indexes.push({ name, keys, options }); },
    })),
  } as unknown as Db;

  beforeEach(() => { collections.clear(); indexes.length = 0; jest.clearAllMocks(); });

  it('creates a strict tenant-scoped calendar collection and stable indexes', async () => {
    await applyAcademicCalendarMigration(db);
    expect(ACADEMIC_CALENDAR_MIGRATION_VERSION).toBe('202612250001');
    expect(collections.get('tenant_academic_calendars')?.options).toEqual(expect.objectContaining({
      validator: ACADEMIC_CALENDAR_VALIDATOR, validationLevel: 'strict', validationAction: 'error',
    }));
    expect(indexes).toHaveLength(2);
    expect(indexes[0]).toEqual({
      name: 'tenant_academic_calendars',
      keys: { tenantId: 1, academicYearCode: 1 },
      options: { name: 'tenant_academic_calendar_year_unique', unique: true },
    });
  });

  it('fails closed when an existing calendar collection has a different validator', async () => {
    collections.set('tenant_academic_calendars', { options: {
      validator: { $jsonSchema: { bsonType: 'object' } }, validationLevel: 'strict', validationAction: 'error',
    } });
    await expect(applyAcademicCalendarMigration(db)).rejects.toThrow('exact strict calendar validator');
    expect(indexes).toHaveLength(0);
  });
});
