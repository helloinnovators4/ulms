export interface DemoDataFixtureRecord {
  readonly fixtureId: string;
  readonly entityType: 'institution' | 'student' | 'course' | 'enrolment';
  readonly demoOnly: true;
  readonly displayName: string;
  readonly attributes: Readonly<Record<string, string | number | boolean>>;
}

const UNSAFE_DEMO_ATTRIBUTE_KEY = /(password|secret|token|phone|mobile|telephone|ssn|passport|medical|address|birth|\bdob\b|national.?id|government.?id|bank|credit.?card|card.?number|iban|routing.?number|account.?number|payroll|compensation|income|wage|health|diagnos|tax)/i;

/** Reject attribute names that could carry personal, financial, health, or credential data. */
export function isSafeDemoDataAttributeKey(key: string): boolean {
  return typeof key === 'string' && key.trim().length > 0 && key.length <= 80 &&
    !UNSAFE_DEMO_ATTRIBUTE_KEY.test(key);
}
