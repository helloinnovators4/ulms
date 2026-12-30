const STATUSES = new Set(["PENDING", "ACTIVE", "SUSPENDED", "WITHDRAWN"]);

function isValidEmail(value) {
  if (value.length > 254) return false;
  const at = value.indexOf("@");
  if (at < 1 || at !== value.lastIndexOf("@") || at > 64 || at === value.length - 1) return false;
  const local = value.slice(0, at);
  if (local.startsWith(".") || local.endsWith(".") || local.includes("..")) return false;
  for (let index = 0; index < local.length; index += 1) {
    const code = local.charCodeAt(index);
    const isLetter = (code >= 65 && code <= 90) || (code >= 97 && code <= 122);
    const isDigit = code >= 48 && code <= 57;
    const isAtomSpecial = "!#$%&'*+-/=?^_`{|}~".includes(local[index]);
    if (!isLetter && !isDigit && code !== 46 && !isAtomSpecial) return false;
  }
  for (let index = 0; index < value.length; index += 1) {
    const code = value.charCodeAt(index);
    if (code <= 32 || code === 127) return false;
  }
  const domain = value.slice(at + 1);
  if (domain.length > 253 || domain.indexOf(".") < 1 || domain.endsWith(".")) return false;
  const labels = domain.split(".");
  if (labels.length < 2) return false;
  for (const label of labels) {
    if (label.length < 1 || label.length > 63 || label.startsWith("-") || label.endsWith("-")) return false;
    for (let index = 0; index < label.length; index += 1) {
      const code = label.charCodeAt(index);
      const isLetter = (code >= 65 && code <= 90) || (code >= 97 && code <= 122);
      const isDigit = code >= 48 && code <= 57;
      if (!isLetter && !isDigit && code !== 45) return false;
    }
  }
  return true;
}

function isRecord(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function text(value, field, max = 120) {
  if (typeof value !== "string" || !value.trim() || value.trim().length > max) {
    throw new TypeError(field + " must be a non-empty string of at most " + max + " characters.");
  }
  return value.trim();
}
function optionalText(value, field, max = 160) {
  if (value === undefined || value === null || value === "") return null;
  return text(value, field, max);
}
function isoDate(value, field) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new TypeError(field + " must use YYYY-MM-DD.");
  }
  const parsed = new Date(value + "T00:00:00.000Z");
  if (!Number.isFinite(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value) {
    throw new TypeError(field + " is not a valid calendar date.");
  }
  return value;
}

/** Validate a minimal student profile write command using trusted request context. */
export function validateStudentProfileCommand(value, context = {}) {
  if (!isRecord(value)) throw new TypeError("Student profile command must be an object.");
  const tenantId = text(context.tenantId, "trusted tenantId");
  const actorId = text(context.actorId, "trusted actorId");
  const studentId = text(value.studentId, "studentId");
  const legalGivenName = text(value.legalGivenName, "legalGivenName");
  const legalFamilyName = text(value.legalFamilyName, "legalFamilyName");
  const preferredName = optionalText(value.preferredName, "preferredName");
  const email = optionalText(value.email, "email", 254);
  if (email && !isValidEmail(email)) throw new TypeError("email must be a valid email address.");
  const phone = optionalText(value.phone, "phone", 40);
  if (phone && !/^[+0-9().\s-]{6,40}$/.test(phone)) throw new TypeError("phone contains unsupported characters or length.");
  const dateOfBirth = value.dateOfBirth == null ? null : isoDate(value.dateOfBirth, "dateOfBirth");
  const version = value.expectedVersion;
  if (version !== undefined && (!Number.isSafeInteger(version) || version < 0)) {
    throw new TypeError("expectedVersion must be a nonnegative safe integer.");
  }
  const requestId = text(value.requestId, "requestId", 128);
  return Object.freeze({
    tenantId, actorId, studentId, legalGivenName, legalFamilyName, preferredName,
    email: email?.toLowerCase() ?? null, phone, dateOfBirth, requestId,
    ...(version === undefined ? {} : { expectedVersion: version })
  });
}

/** Validate a student profile response and bind it to the active tenant/student context. */
export function validateStudentProfileRecord(value, expected = {}) {
  if (!isRecord(value)) throw new TypeError("Student profile response must be an object.");
  const id = text(value.id, "profile id");
  const tenantId = text(value.tenantId, "profile tenantId");
  const studentId = text(value.studentId, "profile studentId");
  if (expected.tenantId !== undefined && tenantId !== expected.tenantId) {
    throw new Error("Student profile belongs to a different tenant.");
  }
  if (expected.studentId !== undefined && studentId !== expected.studentId) {
    throw new Error("Student profile does not match the requested student.");
  }
  const version = value.version;
  if (!Number.isSafeInteger(version) || version < 1) throw new TypeError("Student profile version is invalid.");
  const status = value.status;
  if (!STATUSES.has(status)) throw new TypeError("Student profile status is invalid.");
  const legalGivenName = text(value.legalGivenName, "legalGivenName");
  const legalFamilyName = text(value.legalFamilyName, "legalFamilyName");
  const preferredName = optionalText(value.preferredName, "preferredName");
  const email = optionalText(value.email, "email", 254);
  if (email && !isValidEmail(email)) throw new TypeError("email must be a valid email address.");
  const phone = optionalText(value.phone, "phone", 40);
  if (phone && !/^[+0-9().\s-]{6,40}$/.test(phone)) throw new TypeError("phone contains unsupported characters or length.");
  const dateOfBirth = value.dateOfBirth == null ? null : isoDate(value.dateOfBirth, "dateOfBirth");
  const updatedAt = value.updatedAt;
  if (typeof updatedAt !== "string" || !Number.isFinite(Date.parse(updatedAt))) {
    throw new TypeError("updatedAt must be a valid timestamp.");
  }
  return Object.freeze({ id, tenantId, studentId, version, status, legalGivenName,
    legalFamilyName, preferredName, email: email?.toLowerCase() ?? null, phone,
    dateOfBirth, updatedAt: new Date(updatedAt).toISOString() });
}
