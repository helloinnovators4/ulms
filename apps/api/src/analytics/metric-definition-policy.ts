const IDENTIFIER = /^[a-z][a-z0-9]*(?:[._-][a-z0-9]+){0,7}$/;
const FIELD = /^[a-zA-Z][a-zA-Z0-9_]*(?:\.[a-zA-Z][a-zA-Z0-9_]*){0,3}$/;
const AGGREGATIONS = new Set(["count", "sum", "average", "minimum", "maximum", "distinct_count"]);
const VISIBILITY = new Set(["tenant_private", "platform_aggregate_only"]);
const LIFECYCLE = new Set(["draft", "active", "retired"]);
const SENSITIVE_DIMENSION = /(?:^|[._-])(email|phone|mobile|address|street|birth|birth[_-]?date|date[_-]?of[_-]?birth|dob|name|password|token|credential|national[_-]?(?:id|identifier)|passport(?:[_-]?(?:number|no))?|(?:student|learner|staff|employee|person|user)[_-]?(?:id|identifier|number|no))(?:$|[._-])/i;
const SENSITIVE_FIELD_TOKENS = new Set([
  "email", "phone", "mobile", "address", "street", "birth", "dob", "name",
  "password", "token", "credential", "passport"
]);
function isSensitiveFieldPath(value: string): boolean {
  if (SENSITIVE_DIMENSION.test(value)) return true;
  const tokens = value.replace(/([a-z0-9])([A-Z])/g, "$1.$2").toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
  if (tokens.some(token => SENSITIVE_FIELD_TOKENS.has(token))) return true;
  const identitySubjects = new Set(["student", "learner", "staff", "employee", "person", "user"]);
  return tokens.some(token => token === "national") ||
    tokens.some(token => identitySubjects.has(token)) && tokens.some(token => ["id", "identifier", "number", "no"].includes(token));
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function plain(value: unknown): value is Record<string, any> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function assertFields(value: Record<string, any>, allowed: Set<string>): void {
  for (const key of Reflect.ownKeys(value)) {
    if (typeof key !== "string") throw new TypeError("Metric definition must not contain symbol properties.");
    const descriptor = Object.getOwnPropertyDescriptor(value, key);
    if (!allowed.has(key) || !descriptor || descriptor.enumerable !== true ||
        !Object.prototype.hasOwnProperty.call(descriptor, "value")) {
      throw new TypeError("Metric definition contains unsupported or accessor-backed fields.");
    }
  }
}
function parseDimensions(value: unknown): readonly string[] {
  if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype ||
      Reflect.ownKeys(value).length !== value.length + 1) {
    throw new TypeError("Dimensions must be a dense native array without extra properties.");
  }
  const dimensions: string[] = [];
  const seen = new Set<string>();
  for (let index = 0; index < value.length; index += 1) {
    const descriptor = Object.getOwnPropertyDescriptor(value, String(index));
    if (!descriptor || descriptor.enumerable !== true ||
        !Object.prototype.hasOwnProperty.call(descriptor, "value")) {
      throw new TypeError("Dimensions must contain only indexed data values.");
    }
    const field = descriptor.value;
    if (!text(field, 160) || !FIELD.test(field) || isSensitiveFieldPath(field) || seen.has(field)) {
      throw new TypeError("Dimensions must be unique, bounded, non-sensitive field references.");
    }
    seen.add(field);
    dimensions.push(field);
  }
  return Object.freeze(dimensions);
}
function text(value: unknown, max: number): value is string {
  return typeof value === "string" && value.trim().length > 0 &&
    value.trim().length <= max &&
    // eslint-disable-next-line no-control-regex
    !/[\u0000-\u001f\u007f]/.test(value);
}

/**
 * Validates a governed, tenant-aware analytics metric definition.
 * Does not execute queries, grant access, or publish dashboard data.
 */
export function createMetricDefinition(input: unknown) {
  if (!plain(input)) throw new TypeError("Metric definition must be a plain object.");
  const allowed = new Set([
    "metricId", "version", "name", "description", "domain", "sourceRef",
    "aggregation", "valueField", "timeField", "dimensions", "defaultWindowDays",
    "maxWindowDays", "freshnessSlaMinutes", "visibility", "minimumCohortSize",
    "lifecycle"
  ]);
  assertFields(input, allowed);
  if (!text(input.metricId, 80) || !IDENTIFIER.test(input.metricId)) throw new TypeError("Metric ID is invalid.");
  if (!text(input.version, 32) || !/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(input.version)) {
    throw new TypeError("Metric version must use semantic versioning.");
  }
  if (!text(input.name, 120) || !text(input.description, 1000) || !text(input.domain, 64) || !IDENTIFIER.test(input.domain)) {
    throw new TypeError("Metric name, description and domain are required and bounded.");
  }
  if (!text(input.sourceRef, 200) || !/^[A-Za-z0-9][A-Za-z0-9._:/#-]*$/.test(input.sourceRef) || /^[a-z][a-z0-9+.-]*:\/\//i.test(input.sourceRef)) {
    throw new TypeError("Metric source reference is invalid.");
  }
  if (!AGGREGATIONS.has(input.aggregation)) throw new TypeError("Metric aggregation is unsupported.");
  if (input.aggregation === "count") {
    if (input.valueField !== undefined) throw new TypeError("Count metrics cannot specify a value field.");
  } else if (!text(input.valueField, 160) || !FIELD.test(input.valueField) || isSensitiveFieldPath(input.valueField)) {
    throw new TypeError("This aggregation requires a valid, non-sensitive value field.");
  }
  if (!text(input.timeField, 160) || !FIELD.test(input.timeField) || isSensitiveFieldPath(input.timeField)) {
    throw new TypeError("A valid, non-sensitive time field is required for bounded analytics.");
  }
  const dimensions = parseDimensions(input.dimensions);
  if (dimensions.length > 12) {
    throw new TypeError("Dimensions must be unique, bounded, non-sensitive field references.");
  }
  if (!Number.isSafeInteger(input.defaultWindowDays) || input.defaultWindowDays < 1 ||
      !Number.isSafeInteger(input.maxWindowDays) || input.maxWindowDays < input.defaultWindowDays ||
      input.maxWindowDays > 3660) {
    throw new TypeError("Metric query windows must be bounded and ordered.");
  }
  if (!Number.isSafeInteger(input.freshnessSlaMinutes) || input.freshnessSlaMinutes < 1 ||
      input.freshnessSlaMinutes > 525600) {
    throw new TypeError("Metric freshness SLA must be between 1 minute and 365 days.");
  }
  if (!VISIBILITY.has(input.visibility)) throw new TypeError("Metric visibility is invalid.");
  if (!Number.isSafeInteger(input.minimumCohortSize) || input.minimumCohortSize < 1 ||
      input.minimumCohortSize > 100000) {
    throw new TypeError("Minimum cohort size is invalid.");
  }
  if (input.visibility === "platform_aggregate_only" && input.minimumCohortSize < 10) {
    throw new TypeError("Platform aggregate metrics require a minimum cohort size of at least 10.");
  }
  if (!LIFECYCLE.has(input.lifecycle)) throw new TypeError("Metric lifecycle is invalid.");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const definition: Record<string, any> = {
    schemaVersion: 1,
    metricId: input.metricId,
    version: input.version,
    name: input.name.trim(),
    description: input.description.trim(),
    domain: input.domain,
    sourceRef: input.sourceRef,
    aggregation: input.aggregation,
    timeField: input.timeField,
    dimensions,
    defaultWindowDays: input.defaultWindowDays,
    maxWindowDays: input.maxWindowDays,
    freshnessSlaMinutes: input.freshnessSlaMinutes,
    visibility: input.visibility,
    minimumCohortSize: input.minimumCohortSize,
    lifecycle: input.lifecycle
  };
  if (input.valueField !== undefined) definition.valueField = input.valueField;
  return Object.freeze(definition);
}
