import type { CalendarPolicy } from "./calendar-policy-contract.mjs";
export type CalendarTermRecord = {
  code: string; name: string; startDate: string; endDate: string;
  status: "scheduled" | "active" | "completed" | "cancelled";
  registrationStartDate?: string; registrationEndDate?: string;
  examinationStartDate?: string; examinationEndDate?: string;
};
export type CalendarRecord = {
  _id: string; academicYearCode: string; name: string; timezone: string;
  startDate: string; endDate: string; status: "draft" | "published" | "archived";
  updatedAt: string; terms: CalendarTermRecord[];
  policyRef?: { policyId: string; policyCode: string; version: number };
};
export type OrganizationRecord = {
  _id: string; code: string; name: string;
  type: "campus" | "faculty" | "school" | "department";
  status: "active" | "archived"; parentId: string | null;
  ancestorIds: string[]; depth: number; updatedAt: string;
};
export function isCalendarList(value: unknown): value is CalendarRecord[];
export function isOrganizationList(value: unknown): value is OrganizationRecord[];
export function hasDuplicateOrganizationIds(items: unknown[]): boolean;
export function isCalendarMutationResult(value: unknown, expected: object): boolean;
export function isOrganizationMutationResult(value: unknown, expected: object): boolean;
