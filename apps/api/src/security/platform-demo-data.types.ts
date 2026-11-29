export interface DemoDataFixtureRecord {
  readonly fixtureId: string;
  readonly entityType: 'institution' | 'student' | 'course' | 'enrolment';
  readonly demoOnly: true;
  readonly displayName: string;
  readonly attributes: Readonly<Record<string, string | number | boolean>>;
}
