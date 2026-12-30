import type { AcademicCourseOffering } from "./course-offering-contract.mjs";
export function parseActiveLearningOfferings(value: unknown): { valid: boolean; items: AcademicCourseOffering[] };
export function learningOfferingLabel(offering: AcademicCourseOffering): string;
