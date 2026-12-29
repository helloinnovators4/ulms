import { types as utilTypes } from "node:util";

const IDENTIFIER = /^[a-z][a-z0-9]*(?:[._-][a-z0-9]+){0,7}$/;
const FIELD = /^[a-zA-Z][a-zA-Z0-9_]*(?:\.[a-zA-Z][a-zA-Z0-9_]*){0,3}$/;
const LIFECYCLE = new Set(["draft", "active", "retired"]);
const VISIBILITY = new Set(["tenant_private", "platform_aggregate_only"]);
const COLUMN_TYPES = new Set(["string", "number", "boolean", "date", "enum"]);
const SENSITIVE_FIELD = /(?:^|[._])(email|phone|mobile|address|street|birth|dob|name|password|token|credential|nationalid|passport|studentid|staffid|accountnumber)(?:$|[._])/i;

function strictRecord(value: unknown, allowed: readonly string[], field: string): Record<string, unknown> {
  if (!value || typeof value !== "object" || utilTypes.isProxy(value) || Array.isArray(value)) {
    throw new TypeError(field + " must be a plain object.");
  }
  try {
    const prototype = Object.getPrototypeOf(value);
    if (prototype !== Object.prototype && prototype !== null) throw new TypeError(field + " must be a plain object.");
    const keys = Reflect.ownKeys(value);
    if (keys.some(key => typeof key !== "string" || !allowed.includes(key))) {
      throw new TypeError(field + " contains unsupported properties.");
    }
    const snapshot: Record<string, unknown> = Object.create(null) as Record<string, unknown>;
    for (const key of keys as string[]) {
      const descriptor = Object.getOwnPropertyDescriptor(value, key);
      if (!descriptor || descriptor.enumerable !== true || !("value" in descriptor)) {
        throw new TypeError(field + " must contain only enumerable data properties.");
      }
      snapshot[key] = descriptor.value;
    }
    return snapshot;
  } catch (error) {
    if (error instanceof TypeError) throw error;
    throw new TypeError(field + " could not be safely inspected.");
  }
}

function strictArray(value: unknown, field: string, min: number, max: number): unknown[] {
  if (utilTypes.isProxy(value) || !Array.isArray(value) ||
      Object.getPrototypeOf(value) !== Array.prototype || value.length < min || value.length > max) {
    throw new TypeError(field + " must be a bounded ordinary array.");
  }
  const keys = Reflect.ownKeys(value);
  if (keys.length !== value.length + 1 || !keys.includes("length")) {
    throw new TypeError(field + " must be dense and contain no extra properties.");
  }
  const snapshot: unknown[] = [];
  for (let index = 0; index < value.length; index++) {
    const descriptor = Object.getOwnPropertyDescriptor(value, String(index));
    if (!descriptor || descriptor.enumerable !== true || !("value" in descriptor)) {
      throw new TypeError(field + " cannot contain holes or accessor properties.");
    }
    snapshot.push(descriptor.value);
  }
  return snapshot;
}

function boundedText(value: unknown, max: number): value is string {
  return typeof value === "string" && value.trim().length > 0 &&
    value.trim().length <= max &&
    // eslint-disable-next-line no-control-regex
    !/[\u0000-\u001f\u007f]/.test(value);
}
function safeField(value: unknown): value is string {
  return boundedText(value, 160) && FIELD.test(value) && !SENSITIVE_FIELD.test(value);
}

/**
 * Validates a governed institutional report definition.
 * This is metadata policy only: it does not execute queries, grant access,
 * materialize data, schedule delivery, or replace record-level authorization.
 */
export function createInstitutionalReportDefinition(input: unknown) {
  const allowed = [
    "reportId", "version", "title", "description", "domain", "sourceRef",
    "requiredPermissions", "columns", "dimensions", "defaultWindowDays",
    "maxWindowDays", "maxRows", "visibility", "minimumCohortSize", "lifecycle"
  ] as const;
  const source = strictRecord(input, allowed, "Report definition");
  if (!boundedText(source.reportId, 80) || !IDENTIFIER.test(source.reportId)) {
    throw new TypeError("Report ID is invalid.");
  }
  if (!boundedText(source.version, 32) || !/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(source.version)) {
    throw new TypeError("Report version must use semantic versioning.");
  }
  if (!boundedText(source.title, 120) || !boundedText(source.description, 1000) ||
      !boundedText(source.domain, 64) || !IDENTIFIER.test(source.domain)) {
    throw new TypeError("Report title, description and domain are required and bounded.");
  }
  if (!boundedText(source.sourceRef, 200) ||
      !/^[A-Za-z0-9][A-Za-z0-9._:/#-]*$/.test(source.sourceRef) ||
      source.sourceRef.includes("://")) {
    throw new TypeError("Report source reference is invalid.");
  }

  const permissions = strictArray(source.requiredPermissions, "requiredPermissions", 1, 20);
  if (permissions.some(permission => !boundedText(permission, 128) ||
      !/^[a-z][a-z0-9]*(?:[._:-][a-z0-9]+){0,7}$/.test(permission as string)) ||
      new Set(permissions).size !== permissions.length) {
    throw new TypeError("One to twenty unique permission identifiers are required.");
  }

  const columns = strictArray(source.columns, "columns", 1, 40);
  const columnIds = new Set<string>();
  const normalizedColumns = columns.map((column: unknown) => {
    const item = strictRecord(column, ["columnId", "label", "field", "type", "classification"], "Report column");
    if (!boundedText(item.columnId, 48) || !IDENTIFIER.test(item.columnId) ||
        columnIds.has(item.columnId) || !boundedText(item.label, 100) ||
        !safeField(item.field) || typeof item.type !== "string" || !COLUMN_TYPES.has(item.type) ||
        !["public", "internal", "confidential"].includes(item.classification as string)) {
      throw new TypeError("Report column identifier, field, type or classification is invalid.");
    }
    columnIds.add(item.columnId);
    return Object.freeze({
      columnId: item.columnId,
      label: item.label.trim(),
      field: item.field,
      type: item.type,
      classification: item.classification
    });
  });

  const dimensions = strictArray(source.dimensions, "dimensions", 0, 12);
  if (dimensions.some((field: unknown) => !safeField(field)) ||
      new Set(dimensions).size !== dimensions.length) {
    throw new TypeError("Report dimensions must be unique, bounded, non-sensitive field references.");
  }
  if (!Number.isSafeInteger(source.defaultWindowDays) || (source.defaultWindowDays as number) < 1 ||
      !Number.isSafeInteger(source.maxWindowDays) || (source.maxWindowDays as number) < (source.defaultWindowDays as number) ||
      (source.maxWindowDays as number) > 3660) {
    throw new TypeError("Report query windows must be bounded and ordered.");
  }
  if (!Number.isSafeInteger(source.maxRows) || (source.maxRows as number) < 1 || (source.maxRows as number) > 10000) {
    throw new TypeError("Report row limit must be between 1 and 10000.");
  }
  if (typeof source.visibility !== "string" || !VISIBILITY.has(source.visibility)) {
    throw new TypeError("Report visibility is invalid.");
  }
  if (!Number.isSafeInteger(source.minimumCohortSize) || (source.minimumCohortSize as number) < 1 ||
      (source.minimumCohortSize as number) > 100000) {
    throw new TypeError("Minimum cohort size is invalid.");
  }
  if (source.visibility === "platform_aggregate_only" && (source.minimumCohortSize as number) < 10) {
    throw new TypeError("Platform aggregate reports require a minimum cohort size of at least 10.");
  }
  if (typeof source.lifecycle !== "string" || !LIFECYCLE.has(source.lifecycle)) {
    throw new TypeError("Report lifecycle is invalid.");
  }
  if (source.visibility === "platform_aggregate_only" &&
      normalizedColumns.some(column => column.classification === "confidential")) {
    throw new TypeError("Platform aggregate reports cannot expose confidential columns.");
  }
  return Object.freeze({
    schemaVersion: 1,
    reportId: source.reportId,
    version: source.version,
    title: source.title.trim(),
    description: source.description.trim(),
    domain: source.domain,
    sourceRef: source.sourceRef,
    requiredPermissions: Object.freeze(permissions as string[]),
    columns: Object.freeze(normalizedColumns),
    dimensions: Object.freeze(dimensions as string[]),
    defaultWindowDays: source.defaultWindowDays,
    maxWindowDays: source.maxWindowDays,
    maxRows: source.maxRows,
    visibility: source.visibility,
    minimumCohortSize: source.minimumCohortSize,
    lifecycle: source.lifecycle
  });
}
