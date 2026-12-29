import { types as utilTypes } from 'node:util';

const IDENTIFIER = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,119}$/;
const CURRENCY = /^[A-Z]{3}$/;
const UTC_DATE = /^\d{4}-\d{2}-\d{2}$/;
const KINDS = new Set(['scholarship', 'sponsorship', 'waiver']);

function snapshotRecord(value: unknown, allowedFields: readonly string[], label: string): Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value) || utilTypes.isProxy(value)) {
    throw new TypeError(label + ' must be a plain data object.');
  }
  try {
    const prototype = Object.getPrototypeOf(value);
    if (prototype !== Object.prototype && prototype !== null) throw new TypeError(label + ' must be a plain data object.');
    const allowed = new Set(allowedFields);
    const snapshot: Record<string, unknown> = Object.create(null) as Record<string, unknown>;
    for (const key of Reflect.ownKeys(value)) {
      if (typeof key !== 'string' || !allowed.has(key)) throw new TypeError(label + ' contains unsupported fields.');
      const descriptor = Object.getOwnPropertyDescriptor(value, key);
      if (!descriptor || descriptor.enumerable !== true || !Object.prototype.hasOwnProperty.call(descriptor, 'value')) {
        throw new TypeError(label + ' must contain only enumerable own data properties.');
      }
      snapshot[key] = descriptor.value;
    }
    return snapshot;
  } catch (error) {
    if (error instanceof TypeError) throw error;
    throw new TypeError(label + ' could not be safely inspected.');
  }
}

function isIdentifier(value: unknown): value is string {
  return typeof value === 'string' && IDENTIFIER.test(value);
}

function isUtcDate(value: unknown): value is string {
  if (typeof value !== 'string' || !UTC_DATE.test(value)) return false;
  const milliseconds = Date.parse(value + 'T00:00:00Z');
  return Number.isFinite(milliseconds) && new Date(milliseconds).toISOString().slice(0, 10) === value;
}

function isBoundedText(value: unknown, max = 500): value is string {
  return typeof value === 'string' && value.trim().length > 0 &&
    value.trim().length <= max && !Array.from(value).some(character => {\n      const code = character.charCodeAt(0);\n      return code < 0x20 || code === 0x7f;\n    });
}

/** Validates a proposed award; it does not authorize or post the award. */
export function createFinancialAwardProposal(input: unknown) {
  const source = snapshotRecord(input, [
    'awardId', 'learnerId', 'kind', 'programReference', 'fundingSourceReference',
    'eligibilityRuleReference', 'currency', 'valueType', 'value',
    'maximumValueMinor', 'effectiveFrom', 'effectiveTo', 'status',
    'nonStackingGroup', 'reason',
  ], 'Award proposal');

  for (const field of ['awardId', 'learnerId', 'programReference', 'fundingSourceReference', 'eligibilityRuleReference']) {
    if (!isIdentifier(source[field])) throw new TypeError(field + ' must be a valid identifier.');
  }
  if (typeof source.kind !== 'string' || !KINDS.has(source.kind)) throw new TypeError('Award kind is invalid.');
  if (typeof source.currency !== 'string' || !CURRENCY.test(source.currency)) throw new TypeError('Currency must be an uppercase ISO 4217 code.');
  if (source.valueType !== 'fixed_minor' && source.valueType !== 'percentage') throw new TypeError('Award value type is invalid.');
  if (typeof source.value !== 'number' || !Number.isFinite(source.value) || source.value <= 0) throw new TypeError('Award value must be positive and finite.');
  if (source.valueType === 'fixed_minor' && (!Number.isSafeInteger(source.value) || source.value <= 0)) {
    throw new TypeError('Fixed award value must be a positive safe integer in minor units.');
  }
  if (source.valueType === 'percentage' && source.value > 100) throw new TypeError('Award percentage cannot exceed 100.');
  if (source.maximumValueMinor !== undefined &&
      (typeof source.maximumValueMinor !== 'number' || !Number.isSafeInteger(source.maximumValueMinor) || source.maximumValueMinor <= 0)) {
    throw new TypeError('Maximum award value must be a positive safe integer in minor units.');
  }
  if (source.valueType === 'fixed_minor' && source.maximumValueMinor !== undefined &&
      source.value > source.maximumValueMinor) throw new TypeError('Fixed award value cannot exceed its maximum.');
  if (!isUtcDate(source.effectiveFrom) || !isUtcDate(source.effectiveTo) || source.effectiveTo < source.effectiveFrom) {
    throw new TypeError('Award effective dates must be valid and ordered.');
  }
  if (source.status !== undefined && source.status !== 'draft') {
    throw new TypeError('New award proposals must begin in draft status.');
  }
  if (source.nonStackingGroup !== undefined && !isIdentifier(source.nonStackingGroup)) {
    throw new TypeError('Non-stacking group must be a valid identifier.');
  }
  if (!isBoundedText(source.reason)) throw new TypeError('A bounded award rationale is required.');

  const result: Record<string, unknown> = {
    schemaVersion: 1,
    awardId: source.awardId,
    learnerId: source.learnerId,
    kind: source.kind,
    programReference: source.programReference,
    fundingSourceReference: source.fundingSourceReference,
    eligibilityRuleReference: source.eligibilityRuleReference,
    currency: source.currency,
    valueType: source.valueType,
    value: source.value,
    effectiveFrom: source.effectiveFrom,
    effectiveTo: source.effectiveTo,
    status: 'draft',
    reason: (source.reason as string).trim(),
  };
  if (source.maximumValueMinor !== undefined) result.maximumValueMinor = source.maximumValueMinor;
  if (source.nonStackingGroup !== undefined) result.nonStackingGroup = source.nonStackingGroup;
  return Object.freeze(result);
}

/** Validates independent approval evidence supplied by a trusted service. */
export function validateFinancialAwardApproval(input: unknown) {
  const source = snapshotRecord(input,
    ['awardId', 'requesterId', 'approverId', 'approvedAt', 'authorizationReference', 'auditReference'],
    'Award approval evidence');
  for (const field of ['awardId', 'requesterId', 'approverId', 'authorizationReference', 'auditReference']) {
    if (!isIdentifier(source[field])) throw new TypeError(field + ' must be a valid identifier.');
  }
  if (source.requesterId === source.approverId) throw new TypeError('Award requester and approver must be different people.');
  if (!isUtcDate(source.approvedAt)) throw new TypeError('Approval date must be a valid UTC calendar date.');
  return Object.freeze({
    schemaVersion: 1,
    awardId: source.awardId,
    requesterId: source.requesterId,
    approverId: source.approverId,
    approvedAt: source.approvedAt,
    authorizationReference: source.authorizationReference,
    auditReference: source.auditReference,
  });
}
