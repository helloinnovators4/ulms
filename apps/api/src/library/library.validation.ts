import { BadRequestException } from "@nestjs/common";
import { types as utilTypes } from "node:util";
import { CreateLibraryCatalogRecordInput, LibraryMaterialType } from "./library.types";

const MATERIAL_TYPES: readonly LibraryMaterialType[] = ["book", "journal", "thesis", "media", "digital"];

function isValidIsbn(value: string): boolean {
  const isbn = value.replace(/-/g, "").toUpperCase();
  if (/^[0-9]{9}[0-9X]$/.test(isbn)) {
    return Array.from(isbn).reduce((sum, character, index) =>
      sum + (character === "X" ? 10 : Number(character)) * (10 - index), 0) % 11 === 0;
  }
  if (/^97[89][0-9]{10}$/.test(isbn)) {
    const digits = Array.from(isbn, Number);
    const sum = digits.slice(0, 12).reduce((total, digit, index) => total + digit * (index % 2 === 0 ? 1 : 3), 0);
    return (10 - (sum % 10)) % 10 === digits[12];
  }
  return false;
}

function safeTextArray(value: unknown, maximum: number, field: string, maxLength: number): string[] {
  if (!Array.isArray(value) || utilTypes.isProxy(value) || Object.getPrototypeOf(value) !== Array.prototype) {
    throw new BadRequestException(field + " must be a plain array.");
  }
  const length = Object.getOwnPropertyDescriptor(value, "length")?.value;
  if (!Number.isSafeInteger(length) || length < (field === "Creators" ? 1 : 0) || length > maximum) {
    throw new BadRequestException(field + " has an invalid number of entries.");
  }
  const keys = Reflect.ownKeys(value);
  if (keys.length !== length + 1 || keys.some(key => key !== "length" &&
    (typeof key !== "string" || !/^(0|[1-9]\d*)$/.test(key) || Number(key) >= length))) {
    throw new BadRequestException(field + " must be dense and have no custom properties.");
  }
  const result: string[] = [];
  const seen = new Set<string>();
  for (let index = 0; index < length; index += 1) {
    const descriptor = Object.getOwnPropertyDescriptor(value, String(index));
    if (!descriptor || descriptor.enumerable !== true || !Object.prototype.hasOwnProperty.call(descriptor, "value") ||
      typeof descriptor.value !== "string" || !descriptor.value.trim() || descriptor.value.trim().length > maxLength) {
      throw new BadRequestException(field + " must contain bounded non-empty text values.");
    }
    const item = descriptor.value.trim();
    const key = item.toLocaleLowerCase("en");
    if (seen.has(key)) throw new BadRequestException(field + " cannot contain duplicates.");
    seen.add(key);
    result.push(item);
  }
  return result;
}

export function validateCreateLibraryCatalogRecord(input: unknown): CreateLibraryCatalogRecordInput {
  if (!input || typeof input !== "object" || Array.isArray(input) || utilTypes.isProxy(input)) {
    throw new BadRequestException("A plain catalog record is required.");
  }
  const allowed = new Set(["accessionNumber", "title", "creators", "materialType", "isbn", "subjects", "publicationYear"]);
  const snapshot: Record<string, unknown> = Object.create(null) as Record<string, unknown>;
  try {
    const prototype = Object.getPrototypeOf(input);
    if (prototype !== Object.prototype && prototype !== null) throw new BadRequestException("Catalog record must be a plain object.");
    for (const key of Reflect.ownKeys(input)) {
      if (typeof key !== "string" || !allowed.has(key)) throw new BadRequestException("Catalog record contains unsupported fields.");
      const descriptor = Object.getOwnPropertyDescriptor(input, key);
      if (!descriptor || descriptor.enumerable !== true || !Object.prototype.hasOwnProperty.call(descriptor, "value")) {
        throw new BadRequestException("Catalog record must contain own enumerable data properties.");
      }
      snapshot[key] = descriptor.value;
    }
  } catch (error) {
    if (error instanceof BadRequestException) throw error;
    throw new BadRequestException("Catalog record cannot be safely inspected.");
  }
  for (const key of ["accessionNumber", "title", "creators", "materialType"]) {
    if (!Object.prototype.hasOwnProperty.call(snapshot, key)) throw new BadRequestException("Catalog record is missing a required field.");
  }
  if (typeof snapshot.accessionNumber !== "string" || !/^[A-Za-z0-9][A-Za-z0-9._/-]{1,63}$/.test(snapshot.accessionNumber.trim())) {
    throw new BadRequestException("Accession number must contain 2–64 valid characters.");
  }
  if (typeof snapshot.title !== "string" || snapshot.title.trim().length < 1 || snapshot.title.trim().length > 240) {
    throw new BadRequestException("Title must contain 1–240 characters.");
  }
  if (!MATERIAL_TYPES.includes(snapshot.materialType as LibraryMaterialType)) throw new BadRequestException("Unsupported library material type.");
  const creators = safeTextArray(snapshot.creators, 20, "Creators", 160);
  const subjects = snapshot.subjects === undefined ? [] : safeTextArray(snapshot.subjects, 30, "Subjects", 80);
  let isbn: string | undefined;
  if (snapshot.isbn !== undefined) {
    if (typeof snapshot.isbn !== "string" || !snapshot.isbn.trim() || !isValidIsbn(snapshot.isbn.trim())) {
      throw new BadRequestException("ISBN must have a valid ISBN-10 or ISBN-13 checksum.");
    }
    isbn = snapshot.isbn.replace(/-/g, "").toUpperCase();
  }
  if (snapshot.publicationYear !== undefined &&
    (!Number.isInteger(snapshot.publicationYear) || (snapshot.publicationYear as number) < 1400 ||
      (snapshot.publicationYear as number) > new Date().getUTCFullYear() + 1)) {
    throw new BadRequestException("Publication year is outside the supported range.");
  }
  return Object.freeze({
    accessionNumber: (snapshot.accessionNumber as string).trim(),
    title: snapshot.title.trim(),
    creators: Object.freeze(creators) as unknown as string[],
    materialType: snapshot.materialType as LibraryMaterialType,
    ...(isbn ? { isbn } : {}),
    subjects: Object.freeze(subjects) as unknown as string[],
    ...(snapshot.publicationYear === undefined ? {} : { publicationYear: snapshot.publicationYear as number }),
  });
}
