export type TenantDemoFixtureRecord = {
  fixtureId: string;
  entityType: "institution" | "student" | "course" | "enrolment";
  demoOnly: true;
  displayName: string;
  attributes: Record<string, string | number | boolean>;
};
export type TenantDemoFixture = {
  datasetId: string;
  name: string;
  description: string;
  environment: "TEST" | "SANDBOX";
  records: TenantDemoFixtureRecord[];
};
export function isTenantDemoFixture(value: unknown, expectedDatasetId?: string): value is TenantDemoFixture;
