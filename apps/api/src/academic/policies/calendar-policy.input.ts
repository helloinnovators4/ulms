import { BadRequestException } from "@nestjs/common";

export interface CreateAcademicCalendarPolicyInput {
  policyCode: string;
  name: string;
  timezone: string;
  effectiveFrom: string;
  effectiveTo: string | null;
  academicYearBoundary: { month: number; day: number };
  termRules: {
    minimumTerms: number; maximumTerms: number;
    minimumDurationDays: number; maximumDurationDays: number;
    minimumGapDays: number; maximumGapDays: number;
  };
  registrationWindowDays: number;
  examinationWindowDays: number;
  holidays: Array<{ code: string; name: string; startDate: string; endDate: string }>;
}

function date(value: unknown, field: string): Date {
  if (typeof value !== "string") throw new BadRequestException(field + " must be a canonical ISO timestamp.");
  const parsed = new Date(value);
  if (!Number.isFinite(parsed.getTime()) || parsed.toISOString() !== value) {
    throw new BadRequestException(field + " must be a canonical ISO timestamp.");
  }
  return parsed;
}

function integer(value: unknown, field: string, minimum: number, maximum: number): number {
  if (!Number.isInteger(value) || (value as number) < minimum || (value as number) > maximum) {
    throw new BadRequestException(field + " must be an integer between " + minimum + " and " + maximum + ".");
  }
  return value as number;
}

export function validateCreateAcademicCalendarPolicy(input: unknown): Omit<CreateAcademicCalendarPolicyInput, "effectiveFrom" | "effectiveTo" | "holidays"> & {
  effectiveFrom: Date; effectiveTo: Date | null;
  holidays: Array<{ code: string; name: string; startDate: Date; endDate: Date }>;
} {
  if (!input || typeof input !== "object" || Array.isArray(input) ||
      (Object.getPrototypeOf(input) !== Object.prototype && Object.getPrototypeOf(input) !== null)) {
    throw new BadRequestException("An academic calendar policy payload is required.");
  }
  const expected = ["policyCode", "name", "timezone", "effectiveFrom", "effectiveTo", "academicYearBoundary", "termRules", "registrationWindowDays", "examinationWindowDays", "holidays"];
  const keys = Reflect.ownKeys(input);
  if (keys.length !== expected.length || keys.some((key) => typeof key !== "string" || !expected.includes(key))) {
    throw new BadRequestException("The policy payload contains missing or unsupported fields.");
  }
  const value = input as Record<string, any>;
  if (typeof value.policyCode !== "string" || !/^[A-Z0-9_-]{2,32}$/.test(value.policyCode)) throw new BadRequestException("policyCode must contain 2–32 uppercase letters, numbers, underscores or hyphens.");
  if (typeof value.name !== "string" || value.name.trim().length < 2 || value.name.trim().length > 120) throw new BadRequestException("Policy name must contain 2–120 characters.");
  if (typeof value.timezone !== "string" || value.timezone.length > 100) throw new BadRequestException("A valid IANA timezone is required.");
  try { new Intl.DateTimeFormat("en", { timeZone: value.timezone }); } catch { throw new BadRequestException("A valid IANA timezone is required."); }
  const effectiveFrom = date(value.effectiveFrom, "effectiveFrom");
  const effectiveTo = value.effectiveTo === null ? null : date(value.effectiveTo, "effectiveTo");
  if (effectiveTo && effectiveTo <= effectiveFrom) throw new BadRequestException("effectiveTo must be later than effectiveFrom.");
  const boundary = value.academicYearBoundary;
  if (!boundary || typeof boundary !== "object" || Array.isArray(boundary) || Reflect.ownKeys(boundary).length !== 2 ||
      !Reflect.ownKeys(boundary).includes("month") || !Reflect.ownKeys(boundary).includes("day")) throw new BadRequestException("academicYearBoundary must contain only month and day.");
  const month = integer(boundary.month, "academicYearBoundary.month", 1, 12);
  const day = integer(boundary.day, "academicYearBoundary.day", 1, new Date(Date.UTC(2000, month, 0)).getUTCDate());
  const rules = value.termRules;
  const ruleKeys = ["minimumTerms", "maximumTerms", "minimumDurationDays", "maximumDurationDays", "minimumGapDays", "maximumGapDays"];
  if (!rules || typeof rules !== "object" || Array.isArray(rules) || Reflect.ownKeys(rules).length !== ruleKeys.length || Reflect.ownKeys(rules).some((key) => !ruleKeys.includes(String(key)))) throw new BadRequestException("termRules must contain exactly the six supported rule fields.");
  const termRules = {
    minimumTerms: integer(rules.minimumTerms, "minimumTerms", 1, 16),
    maximumTerms: integer(rules.maximumTerms, "maximumTerms", 1, 16),
    minimumDurationDays: integer(rules.minimumDurationDays, "minimumDurationDays", 1, 366),
    maximumDurationDays: integer(rules.maximumDurationDays, "maximumDurationDays", 1, 366),
    minimumGapDays: integer(rules.minimumGapDays, "minimumGapDays", 0, 366),
    maximumGapDays: integer(rules.maximumGapDays, "maximumGapDays", 0, 366)
  };
  if (termRules.minimumTerms > termRules.maximumTerms || termRules.minimumDurationDays > termRules.maximumDurationDays || termRules.minimumGapDays > termRules.maximumGapDays) throw new BadRequestException("Each term rule minimum must not exceed its maximum.");
  const registrationWindowDays = integer(value.registrationWindowDays, "registrationWindowDays", 0, 366);
  const examinationWindowDays = integer(value.examinationWindowDays, "examinationWindowDays", 0, 366);
  if (!Array.isArray(value.holidays) || value.holidays.length > 200) throw new BadRequestException("holidays must contain no more than 200 entries.");
  const seen = new Set<string>();
  const holidays = value.holidays.map((holiday: any, index: number) => {
    if (!holiday || typeof holiday !== "object" || Array.isArray(holiday) ||
        Reflect.ownKeys(holiday).length !== 4 || !["code", "name", "startDate", "endDate"].every((key) => Reflect.ownKeys(holiday).includes(key))) throw new BadRequestException("Holiday " + index + " has an invalid shape.");
    if (typeof holiday.code !== "string" || !/^[A-Z0-9_-]{1,32}$/.test(holiday.code) || seen.has(holiday.code)) throw new BadRequestException("Holiday codes must be unique uppercase identifiers.");
    seen.add(holiday.code);
    if (typeof holiday.name !== "string" || holiday.name.trim().length < 2 || holiday.name.trim().length > 120) throw new BadRequestException("Holiday names must contain 2–120 characters.");
    const startDate = date(holiday.startDate, "holiday.startDate");
    const endDate = date(holiday.endDate, "holiday.endDate");
    if (endDate < startDate) throw new BadRequestException("A holiday endDate cannot precede its startDate.");
    return { code: holiday.code, name: holiday.name.trim(), startDate, endDate };
  });
  return { policyCode: value.policyCode, name: value.name.trim(), timezone: value.timezone, effectiveFrom, effectiveTo, academicYearBoundary: { month, day }, termRules, registrationWindowDays, examinationWindowDays, holidays };
}
