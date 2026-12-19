import { BadRequestException } from "@nestjs/common";
import { AcademicOrganizationType, CreateAcademicOrganizationInput } from "./organization.types";

export function validateOrganizationInput(input: CreateAcademicOrganizationInput): void {
  if (!input || typeof input !== "object") {
    throw new BadRequestException("An academic organization payload is required.");
  }
  if (typeof input.code !== "string" || !/^[A-Z0-9_-]{2,32}$/.test(input.code)) {
    throw new BadRequestException("Organization code must contain 2–32 uppercase letters, numbers, underscores or hyphens.");
  }
  if (typeof input.name !== "string" || input.name.trim().length < 2 || input.name.trim().length > 120) {
    throw new BadRequestException("Organization name must contain 2–120 characters.");
  }
  const allowed: readonly AcademicOrganizationType[] = ["campus", "faculty", "school", "department"];
  if (!allowed.includes(input.type)) {
    throw new BadRequestException("Unsupported academic organization type.");
  }
  if (input.parentId !== undefined && input.parentId !== null &&
      (typeof input.parentId !== "string" || input.parentId.trim().length === 0 || input.parentId.length > 128)) {
    throw new BadRequestException("parentId must be a valid organization identifier.");
  }
  if (input.type === "campus" && input.parentId) {
    throw new BadRequestException("A campus must be a root organization within its university tenant.");
  }
  if (input.type === "department" && !input.parentId) {
    throw new BadRequestException("A department must belong to a faculty or school.");
  }
}


export function validateUpdateOrganizationInput(input: unknown): asserts input is {
  name: string;
  expectedUpdatedAt: string;
} {
  if (!input || typeof input !== "object" || Array.isArray(input) ||
      (Object.getPrototypeOf(input) !== Object.prototype && Object.getPrototypeOf(input) !== null)) {
    throw new BadRequestException("An academic organization update payload is required.");
  }
  const keys = Reflect.ownKeys(input);
  if (keys.length !== 2 || keys.some((key) => typeof key !== "string") ||
      !keys.includes("name") || !keys.includes("expectedUpdatedAt")) {
    throw new BadRequestException("Only name and expectedUpdatedAt may be supplied.");
  }
  const name = (input as { name?: unknown }).name;
  const expectedUpdatedAt = (input as { expectedUpdatedAt?: unknown }).expectedUpdatedAt;
  if (typeof name !== "string" || name.trim().length < 2 || name.trim().length > 120) {
    throw new BadRequestException("Organization name must contain 2–120 characters.");
  }
  if (typeof expectedUpdatedAt !== "string") {
    throw new BadRequestException("expectedUpdatedAt must be an ISO timestamp from the latest organization record.");
  }
  const parsed = new Date(expectedUpdatedAt);
  if (!Number.isFinite(parsed.getTime()) || parsed.toISOString() !== expectedUpdatedAt) {
    throw new BadRequestException("expectedUpdatedAt must be a canonical ISO timestamp.");
  }
}


export function validateArchiveOrganizationInput(input: unknown): asserts input is {
  expectedUpdatedAt: string;
} {
  if (!input || typeof input !== "object" || Array.isArray(input) ||
      (Object.getPrototypeOf(input) !== Object.prototype && Object.getPrototypeOf(input) !== null)) {
    throw new BadRequestException("An academic organization archive payload is required.");
  }
  const keys = Reflect.ownKeys(input);
  if (keys.length !== 1 || keys[0] !== "expectedUpdatedAt") {
    throw new BadRequestException("Only expectedUpdatedAt may be supplied when archiving an organization.");
  }
  const expectedUpdatedAt = (input as { expectedUpdatedAt?: unknown }).expectedUpdatedAt;
  if (typeof expectedUpdatedAt !== "string") {
    throw new BadRequestException("expectedUpdatedAt must be an ISO timestamp from the latest organization record.");
  }
  const parsed = new Date(expectedUpdatedAt);
  if (!Number.isFinite(parsed.getTime()) || parsed.toISOString() !== expectedUpdatedAt) {
    throw new BadRequestException("expectedUpdatedAt must be a canonical ISO timestamp.");
  }
}


export function validateRestoreOrganizationInput(input: unknown): asserts input is {
  expectedUpdatedAt: string;
} {
  if (!input || typeof input !== "object" || Array.isArray(input) ||
      (Object.getPrototypeOf(input) !== Object.prototype && Object.getPrototypeOf(input) !== null)) {
    throw new BadRequestException("An academic organization restore payload is required.");
  }
  const keys = Reflect.ownKeys(input);
  if (keys.length !== 1 || keys[0] !== "expectedUpdatedAt") {
    throw new BadRequestException("Only expectedUpdatedAt may be supplied when restoring an organization.");
  }
  const expectedUpdatedAt = (input as { expectedUpdatedAt?: unknown }).expectedUpdatedAt;
  if (typeof expectedUpdatedAt !== "string") {
    throw new BadRequestException("expectedUpdatedAt must be an ISO timestamp from the latest organization record.");
  }
  const parsed = new Date(expectedUpdatedAt);
  if (!Number.isFinite(parsed.getTime()) || parsed.toISOString() !== expectedUpdatedAt) {
    throw new BadRequestException("expectedUpdatedAt must be a canonical ISO timestamp.");
  }
}


export function validateReparentOrganizationInput(input: unknown): asserts input is {
  newParentId: string | null;
  expectedUpdatedAt: string;
} {
  if (!input || typeof input !== "object" || Array.isArray(input) ||
      (Object.getPrototypeOf(input) !== Object.prototype && Object.getPrototypeOf(input) !== null)) {
    throw new BadRequestException("An academic organization reparent payload is required.");
  }
  const keys = Reflect.ownKeys(input);
  if (keys.length !== 2 || keys.some((key) => typeof key !== "string") ||
      !keys.includes("newParentId") || !keys.includes("expectedUpdatedAt")) {
    throw new BadRequestException("Only newParentId and expectedUpdatedAt may be supplied when reparenting an organization.");
  }
  const newParentId = (input as { newParentId?: unknown }).newParentId;
  const expectedUpdatedAt = (input as { expectedUpdatedAt?: unknown }).expectedUpdatedAt;
  if (newParentId !== null &&
      (typeof newParentId !== "string" || newParentId.trim().length === 0 || newParentId.length > 128)) {
    throw new BadRequestException("newParentId must be null or a valid organization identifier.");
  }
  if (typeof expectedUpdatedAt !== "string") {
    throw new BadRequestException("expectedUpdatedAt must be an ISO timestamp from the latest organization record.");
  }
  const parsed = new Date(expectedUpdatedAt);
  if (!Number.isFinite(parsed.getTime()) || parsed.toISOString() !== expectedUpdatedAt) {
    throw new BadRequestException("expectedUpdatedAt must be a canonical ISO timestamp.");
  }
}
