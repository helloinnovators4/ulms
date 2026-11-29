export interface DemoDataFixtureRecord {
  readonly fixtureId: string;
  readonly entityType: 'institution' | 'student' | 'course' | 'enrolment';
  readonly demoOnly: true;
  readonly displayName: string;
  readonly attributes: Readonly<Record<string, string | number | boolean>>;
}

/** Deterministic, fictional fixtures. Never write these to institutional domain collections. */
export const ULMS_DEMO_FIXTURE_RECORDS: readonly DemoDataFixtureRecord[] = Object.freeze([
  { fixtureId: 'demo-institution-001', entityType: 'institution', demoOnly: true, displayName: 'Northstar Demo Institute', attributes: { country: 'CH', code: 'DEMO-NORTHSTAR' } },
  { fixtureId: 'demo-student-001', entityType: 'student', demoOnly: true, displayName: 'Avery Example', attributes: { studentNumber: 'DEMO-STU-001', email: 'avery.example@example.invalid', status: 'ACTIVE' } },
  { fixtureId: 'demo-course-001', entityType: 'course', demoOnly: true, displayName: 'Foundations of Data Literacy', attributes: { courseCode: 'DEMO-DATA-101', credits: 3, status: 'PUBLISHED' } },
  { fixtureId: 'demo-enrolment-001', entityType: 'enrolment', demoOnly: true, displayName: 'Avery Example — Data Literacy', attributes: { studentFixtureId: 'demo-student-001', courseFixtureId: 'demo-course-001', status: 'ENROLLED' } },
]);

export function createUlmsDemoDataset(datasetId: string) {
  return {
    datasetId,
    name: 'ULMS autonomous test fixtures',
    description: 'Fictional, deterministic test data',
    environment: 'TEST' as const,
    records: ULMS_DEMO_FIXTURE_RECORDS.map(record => ({ ...record, attributes: { ...record.attributes } })),
  };
}
