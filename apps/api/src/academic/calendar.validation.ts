import { BadRequestException } from "@nestjs/common";
import { CreateAcademicCalendarInput, AcademicTerm, CancelAcademicTermInput, RegisterAcademicTermDependencyInput, RestoreAcademicCalendarRevisionInput } from "./calendar.types";

export interface ValidatedAcademicCalendarInput {
  academicYearCode: string;
  name: string;
  timezone: string;
  startDate: Date;
  endDate: Date;
  terms: AcademicTerm[];
  policyId?: string;
}

function parseDate(value: string, field: string): Date {
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) {
    throw new BadRequestException(`${field} must be a valid ISO date/time.`);
  }
  return date;
}

export function validateAcademicCalendarInput(input: CreateAcademicCalendarInput): ValidatedAcademicCalendarInput {
  if (!input || typeof input !== "object") {
    throw new BadRequestException("An academic calendar payload is required.");
  }
  if (typeof input.academicYearCode !== "string" || !/^[A-Z0-9_-]{2,32}$/.test(input.academicYearCode)) {
    throw new BadRequestException("academicYearCode must contain 2–32 uppercase letters, numbers, underscores or hyphens.");
  }
  if (typeof input.name !== "string" || input.name.trim().length < 2 || input.name.trim().length > 120) {
    throw new BadRequestException("Calendar name must contain 2–120 characters.");
  }
  if (typeof input.timezone !== "string" || input.timezone.length > 100) {
    throw new BadRequestException("A valid IANA timezone is required.");
  }
  try {
    new Intl.DateTimeFormat("en", { timeZone: input.timezone });
  } catch {
    throw new BadRequestException("A valid IANA timezone is required.");
  }

  const startDate = parseDate(input.startDate, "startDate");
  const endDate = parseDate(input.endDate, "endDate");
  if (startDate >= endDate) {
    throw new BadRequestException("Academic calendar startDate must be earlier than endDate.");
  }
  if (!Array.isArray(input.terms) || input.terms.length > 16) {
    throw new BadRequestException("An academic calendar may contain no more than 16 terms.");
  }

  const seenCodes = new Set<string>();
  const terms = input.terms.map((term): AcademicTerm => {
    if (!term || typeof term !== "object") {
      throw new BadRequestException("Each academic term must be an object.");
    }
    if (typeof term.code !== "string" || !/^[A-Z0-9_-]{1,24}$/.test(term.code)) {
      throw new BadRequestException("Term codes must contain 1–24 uppercase letters, numbers, underscores or hyphens.");
    }
    if (seenCodes.has(term.code)) {
      throw new BadRequestException(`Duplicate term code: ${term.code}`);
    }
    seenCodes.add(term.code);

    if (typeof term.name !== "string" || term.name.trim().length < 2 || term.name.trim().length > 100) {
      throw new BadRequestException("Term names must contain 2–100 characters.");
    }
    const termStart = parseDate(term.startDate, `term ${term.code} startDate`);
    const termEnd = parseDate(term.endDate, `term ${term.code} endDate`);
    if (termStart >= termEnd || termStart < startDate || termEnd > endDate) {
      throw new BadRequestException(`Term ${term.code} must have valid dates within its academic calendar.`);
    }
    const registrationStartDate = term.registrationStartDate === undefined
      ? undefined : parseDate(term.registrationStartDate, `term ${term.code} registrationStartDate`);
    const registrationEndDate = term.registrationEndDate === undefined
      ? undefined : parseDate(term.registrationEndDate, `term ${term.code} registrationEndDate`);
    if ((registrationStartDate === undefined) !== (registrationEndDate === undefined)) {
      throw new BadRequestException(`Term ${term.code} registration window requires both start and end dates.`);
    }
    if (registrationStartDate && registrationEndDate &&
        (registrationStartDate > registrationEndDate || registrationEndDate > termStart)) {
      throw new BadRequestException(`Term ${term.code} registration window must be ordered and end no later than the term start.`);
    }
    const examinationStartDate = term.examinationStartDate === undefined
      ? undefined : parseDate(term.examinationStartDate, `term ${term.code} examinationStartDate`);
    const examinationEndDate = term.examinationEndDate === undefined
      ? undefined : parseDate(term.examinationEndDate, `term ${term.code} examinationEndDate`);
    if ((examinationStartDate === undefined) !== (examinationEndDate === undefined)) {
      throw new BadRequestException(`Term ${term.code} examination window requires both start and end dates.`);
    }
    if (examinationStartDate && examinationEndDate &&
        (examinationStartDate > examinationEndDate || examinationStartDate < termEnd)) {
      throw new BadRequestException(`Term ${term.code} examination window must be ordered and start no earlier than the term end.`);
    }
    return {
      code: term.code,
      name: term.name.trim(),
      startDate: termStart,
      endDate: termEnd,
      status: "scheduled",
      ...(registrationStartDate && registrationEndDate ? { registrationStartDate, registrationEndDate } : {}),
      ...(examinationStartDate && examinationEndDate ? { examinationStartDate, examinationEndDate } : {})
    };
  }).sort((a, b) => a.startDate.getTime() - b.startDate.getTime());

  for (let index = 1; index < terms.length; index += 1) {
    if (terms[index - 1].endDate > terms[index].startDate) {
      throw new BadRequestException(`Academic terms ${terms[index - 1].code} and ${terms[index].code} overlap.`);
    }
  }

  if (input.policyId !== undefined && (typeof input.policyId !== "string" || input.policyId.trim().length < 1 || input.policyId.length > 128)) {
    throw new BadRequestException("policyId must be a non-empty identifier of at most 128 characters.");
  }

  return {
    ...(input.policyId ? { policyId: input.policyId } : {}),
    academicYearCode: input.academicYearCode,
    name: input.name.trim(),
    timezone: input.timezone,
    startDate,
    endDate,
    terms
  };
}


export function validateUpdateAcademicCalendarTermsInput(input: unknown): asserts input is {
  terms: readonly import("./calendar.types").CreateAcademicTermInput[];
  expectedUpdatedAt: string;
} {
  if (!input || typeof input !== "object" || Array.isArray(input) ||
      (Object.getPrototypeOf(input) !== Object.prototype && Object.getPrototypeOf(input) !== null)) {
    throw new BadRequestException("An academic calendar term update payload is required.");
  }
  const keys = Reflect.ownKeys(input);
  if (keys.length !== 2 || keys.some((key) => typeof key !== "string") ||
      !keys.includes("terms") || !keys.includes("expectedUpdatedAt")) {
    throw new BadRequestException("Only terms and expectedUpdatedAt may be supplied.");
  }
  const expectedUpdatedAt = (input as { expectedUpdatedAt?: unknown }).expectedUpdatedAt;
  const terms = (input as { terms?: unknown }).terms;
  if (typeof expectedUpdatedAt !== "string") {
    throw new BadRequestException("expectedUpdatedAt must be the current calendar version timestamp.");
  }
  const parsed = new Date(expectedUpdatedAt);
  if (!Number.isFinite(parsed.getTime()) || parsed.toISOString() !== expectedUpdatedAt) {
    throw new BadRequestException("expectedUpdatedAt must be a canonical ISO timestamp.");
  }
  if (!Array.isArray(terms) || terms.length > 16) {
    throw new BadRequestException("An academic calendar may contain no more than 16 terms.");
  }
}


export function validateUpdateAcademicCalendarMetadataInput(input: unknown): asserts input is {
  academicYearCode: string;
  name: string;
  timezone: string;
  startDate: string;
  endDate: string;
  expectedUpdatedAt: string;
} {
  if (!input || typeof input !== "object" || Array.isArray(input) ||
      (Object.getPrototypeOf(input) !== Object.prototype && Object.getPrototypeOf(input) !== null)) {
    throw new BadRequestException("An academic calendar metadata update payload is required.");
  }
  const expectedKeys = ["academicYearCode", "name", "timezone", "startDate", "endDate", "expectedUpdatedAt"];
  const keys = Reflect.ownKeys(input);
  if (keys.length !== expectedKeys.length || keys.some((key) => typeof key !== "string" || !expectedKeys.includes(key))) {
    throw new BadRequestException("Only academicYearCode, name, timezone, startDate, endDate and expectedUpdatedAt may be supplied.");
  }
  const value = input as Record<string, unknown>;
  if (typeof value.expectedUpdatedAt !== "string") {
    throw new BadRequestException("expectedUpdatedAt must be the current calendar version timestamp.");
  }
  const parsed = new Date(value.expectedUpdatedAt);
  if (!Number.isFinite(parsed.getTime()) || parsed.toISOString() !== value.expectedUpdatedAt) {
    throw new BadRequestException("expectedUpdatedAt must be a canonical ISO timestamp.");
  }
  if (typeof value.academicYearCode !== "string" || !/^[A-Z0-9_-]{2,32}$/.test(value.academicYearCode)) {
    throw new BadRequestException("academicYearCode must contain 2–32 uppercase letters, numbers, underscores or hyphens.");
  }
  if (typeof value.name !== "string" || value.name.trim().length < 2 || value.name.trim().length > 120) {
    throw new BadRequestException("Calendar name must contain 2–120 characters.");
  }
  if (typeof value.timezone !== "string" || value.timezone.length > 100) {
    throw new BadRequestException("A valid IANA timezone is required.");
  }
  try {
    new Intl.DateTimeFormat("en", { timeZone: value.timezone });
  } catch {
    throw new BadRequestException("A valid IANA timezone is required.");
  }
  for (const field of ["startDate", "endDate"] as const) {
    if (typeof value[field] !== "string" || !Number.isFinite(new Date(value[field]).getTime())) {
      throw new BadRequestException(field + " must be a valid ISO date/time.");
    }
  }
  if (new Date(value.startDate as string) >= new Date(value.endDate as string)) {
    throw new BadRequestException("Academic calendar startDate must be earlier than endDate.");
  }
}


export function validateAcademicCalendarLifecycleInput(input: unknown): asserts input is {
  expectedUpdatedAt: string;
} {
  if (!input || typeof input !== "object" || Array.isArray(input) ||
      (Object.getPrototypeOf(input) !== Object.prototype && Object.getPrototypeOf(input) !== null)) {
    throw new BadRequestException("An academic calendar lifecycle payload is required.");
  }
  const keys = Reflect.ownKeys(input);
  if (keys.length !== 1 || keys[0] !== "expectedUpdatedAt") {
    throw new BadRequestException("Only expectedUpdatedAt may be supplied for calendar lifecycle changes.");
  }
  const expectedUpdatedAt = (input as { expectedUpdatedAt?: unknown }).expectedUpdatedAt;
  if (typeof expectedUpdatedAt !== "string") {
    throw new BadRequestException("expectedUpdatedAt must be the current calendar version timestamp.");
  }
  const parsed = new Date(expectedUpdatedAt);
  if (!Number.isFinite(parsed.getTime()) || parsed.toISOString() !== expectedUpdatedAt) {
    throw new BadRequestException("expectedUpdatedAt must be a canonical ISO timestamp.");
  }
}


export function validateCancelAcademicTermInput(input: unknown): asserts input is CancelAcademicTermInput {
  if (!input || typeof input !== "object" || Array.isArray(input) ||
      (Object.getPrototypeOf(input) !== Object.prototype && Object.getPrototypeOf(input) !== null)) {
    throw new BadRequestException("A term cancellation payload is required.");
  }
  const keys = Reflect.ownKeys(input);
  if (keys.length !== 2 || keys.some((key) => typeof key !== "string") ||
      !keys.includes("reason") || !keys.includes("expectedUpdatedAt")) {
    throw new BadRequestException("Only reason and expectedUpdatedAt may be supplied for term cancellation.");
  }
  const value = input as Record<string, unknown>;
  if (typeof value.expectedUpdatedAt !== "string") {
    throw new BadRequestException("expectedUpdatedAt must be the current calendar version timestamp.");
  }
  const expected = new Date(value.expectedUpdatedAt);
  if (!Number.isFinite(expected.getTime()) || expected.toISOString() !== value.expectedUpdatedAt) {
    throw new BadRequestException("expectedUpdatedAt must be a canonical ISO timestamp.");
  }
  if (typeof value.reason !== "string" || value.reason.trim().length < 10 ||
      value.reason.trim().length > 500 || /[\u0000-\u0008\u000B\u000C\u000E-\u001F]/.test(value.reason)) {
    throw new BadRequestException("A cancellation reason between 10 and 500 characters is required.");
  }
}


export function validateRegisterAcademicTermDependencyInput(input: unknown): asserts input is RegisterAcademicTermDependencyInput {
  if (!input || typeof input !== "object" || Array.isArray(input) ||
      (Object.getPrototypeOf(input) !== Object.prototype && Object.getPrototypeOf(input) !== null)) {
    throw new BadRequestException("A term dependency payload is required.");
  }
  const keys = Reflect.ownKeys(input);
  if (keys.length !== 2 || keys.some((key) => typeof key !== "string") ||
      !keys.includes("dependencyType") || !keys.includes("dependencyId")) {
    throw new BadRequestException("Only dependencyType and dependencyId may be supplied.");
  }
  const value = input as Record<string, unknown>;
  if (!["timetable", "course-offering", "enrolment", "attendance", "assessment", "finance"].includes(String(value.dependencyType))) {
    throw new BadRequestException("Unsupported academic term dependency type.");
  }
  if (typeof value.dependencyId !== "string" || value.dependencyId.trim().length < 1 ||
      value.dependencyId.length > 128 || /[\u0000-\u001F]/.test(value.dependencyId)) {
    throw new BadRequestException("dependencyId must be a non-empty identifier of at most 128 characters.");
  }
}

export function validateReleaseAcademicTermDependencyInput(input: unknown): asserts input is { reason: string } {
  if (!input || typeof input !== "object" || Array.isArray(input) ||
      (Object.getPrototypeOf(input) !== Object.prototype && Object.getPrototypeOf(input) !== null)) {
    throw new BadRequestException("A dependency release payload is required.");
  }
  const keys = Reflect.ownKeys(input);
  if (keys.length !== 1 || keys[0] !== "reason") {
    throw new BadRequestException("Only reason may be supplied when releasing a dependency.");
  }
  const reason = (input as { reason?: unknown }).reason;
  if (typeof reason !== "string" || reason.trim().length < 10 || reason.trim().length > 500 ||
      /[\u0000-\u0008\u000B\u000C\u000E-\u001F]/.test(reason)) {
    throw new BadRequestException("A dependency release reason between 10 and 500 characters is required.");
  }
}


export function validateRestoreAcademicCalendarRevisionInput(input: unknown): asserts input is RestoreAcademicCalendarRevisionInput {
  if (!input || typeof input !== "object" || Array.isArray(input) ||
      (Object.getPrototypeOf(input) !== Object.prototype && Object.getPrototypeOf(input) !== null)) {
    throw new BadRequestException("A calendar revision restore payload is required.");
  }
  const keys = Reflect.ownKeys(input);
  if (keys.length !== 3 || keys.some((key) => typeof key !== "string") ||
      !keys.includes("sourceRevisionId") || !keys.includes("expectedUpdatedAt") || !keys.includes("reason")) {
    throw new BadRequestException("Only sourceRevisionId, expectedUpdatedAt and reason may be supplied for revision restore.");
  }
  const value = input as Record<string, unknown>;
  if (typeof value.sourceRevisionId !== "string" || value.sourceRevisionId.trim().length < 1 ||
      value.sourceRevisionId.length > 128 || /[\u0000-\u001F]/.test(value.sourceRevisionId)) {
    throw new BadRequestException("sourceRevisionId must be a non-empty revision identifier of at most 128 characters.");
  }
  if (typeof value.expectedUpdatedAt !== "string") {
    throw new BadRequestException("expectedUpdatedAt must be the current calendar version timestamp.");
  }
  const expected = new Date(value.expectedUpdatedAt);
  if (!Number.isFinite(expected.getTime()) || expected.toISOString() !== value.expectedUpdatedAt) {
    throw new BadRequestException("expectedUpdatedAt must be a canonical ISO timestamp.");
  }
  if (typeof value.reason !== "string" || value.reason.trim().length < 10 ||
      value.reason.trim().length > 500 || /[\u0000-\u0008\u000B\u000C\u000E-\u001F]/.test(value.reason)) {
    throw new BadRequestException("A revision restore reason between 10 and 500 characters is required.");
  }
}
