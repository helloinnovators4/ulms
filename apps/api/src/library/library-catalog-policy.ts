import { BadRequestException } from '@nestjs/common';
import { types as utilTypes } from 'node:util';

export type LibraryMaterialType = 'book' | 'journal' | 'thesis' | 'media' | 'digital';
export interface LibraryCatalogEntry {
  tenantId: string;
  accessionNumber: string;
  title: string;
  creators: string[];
  materialType: LibraryMaterialType;
  isbn?: string;
  subjects: string[];
  publicationYear?: number;
}

const FIELDS = ['accessionNumber', 'title', 'creators', 'materialType', 'isbn', 'subjects', 'publicationYear'] as const;
const TENANT_ID = /^[A-Za-z0-9][A-Za-z0-9._:/-]{0,127}$/;
const ACCESSION = /^[A-Za-z0-9][A-Za-z0-9._/-]{1,63}$/;
const MATERIAL_TYPES = new Set(['book', 'journal', 'thesis', 'media', 'digital']);

function fail(message: string): never { throw new BadRequestException(message); }

function snapshotRecord(input: unknown): Record<string, unknown> {
  if (!input || typeof input !== 'object' || utilTypes.isProxy(input) || Array.isArray(input)) fail('Catalog record must be a non-proxy plain object.');
  try {
    const prototype = Object.getPrototypeOf(input);
    if (prototype !== Object.prototype && prototype !== null) fail('Catalog record must be a plain object.');
    const keys = Reflect.ownKeys(input);
    if (keys.some(key => typeof key !== 'string' || !FIELDS.includes(key as typeof FIELDS[number]))) fail('Catalog record contains unsupported fields.');
    const result: Record<string, unknown> = Object.create(null) as Record<string, unknown>;
    for (const key of keys as string[]) {
      const descriptor = Object.getOwnPropertyDescriptor(input, key);
      if (!descriptor || descriptor.enumerable !== true || !Object.prototype.hasOwnProperty.call(descriptor, 'value')) fail('Catalog record must contain own enumerable data properties.');
      result[key] = descriptor.value;
    }
    return result;
  } catch (error) {
    if (error instanceof BadRequestException) throw error;
    fail('Catalog record cannot be safely inspected.');
  }
}

function boundedList(input: unknown, field: string, maximum: number): string[] {
  if (utilTypes.isProxy(input) || !Array.isArray(input)) fail(field + ' must be a plain array.');
  try {
    if (Object.getPrototypeOf(input) !== Array.prototype) fail(field + ' must be a plain array.');
    const length = Object.getOwnPropertyDescriptor(input, 'length')?.value;
    if (!Number.isSafeInteger(length) || length < 0 || length > maximum) fail(field + ' exceeds its item limit.');
    const keys = Reflect.ownKeys(input);
    if (keys.length !== length + 1 || keys.some(key => key !== 'length' && (typeof key !== 'string' || !/^(0|[1-9][0-9]*)$/.test(key) || Number(key) >= length))) {
      fail(field + ' must be a dense array without custom properties.');
    }
    const result: string[] = [];
    const seen = new Set<string>();
    for (let index = 0; index < length; index += 1) {
      const descriptor = Object.getOwnPropertyDescriptor(input, String(index));
      if (!descriptor || descriptor.enumerable !== true || !Object.prototype.hasOwnProperty.call(descriptor, 'value') ||
          typeof descriptor.value !== 'string' || !descriptor.value.trim() || descriptor.value.trim().length > 160) {
        fail(field + ' must contain bounded non-empty text values.');
      }
      const item = descriptor.value.trim();
      const normalized = item.toLocaleLowerCase('en');
      if (seen.has(normalized)) fail(field + ' cannot contain duplicate values.');
      seen.add(normalized);
      result.push(item);
    }
    return result;
  } catch (error) {
    if (error instanceof BadRequestException) throw error;
    fail(field + ' must be safely readable.');
  }
}

function validIsbn(value: string): boolean {
  const isbn = value.replace(/-/g, '').toUpperCase();
  if (/^[0-9]{9}[0-9X]$/.test(isbn)) {
    const checksum = Array.from(isbn).reduce((sum, character, index) => sum + (character === 'X' ? 10 : Number(character)) * (10 - index), 0);
    return checksum % 11 === 0;
  }
  if (/^97[89][0-9]{10}$/.test(isbn)) {
    const digits = Array.from(isbn, Number);
    const checksum = digits.slice(0, 12).reduce((sum, digit, index) => sum + digit * (index % 2 === 0 ? 1 : 3), 0);
    return (10 - (checksum % 10)) % 10 === digits[12];
  }
  return false;
}

/** Companion-native snapshot matching the primary library create-command contract. */
export function snapshotLibraryCatalogEntry(input: unknown, trustedTenantId: unknown): LibraryCatalogEntry {
  if (typeof trustedTenantId !== 'string' || !TENANT_ID.test(trustedTenantId)) fail('A verified tenant identifier is required.');
  const value = snapshotRecord(input);
  for (const field of ['accessionNumber', 'title', 'creators', 'materialType']) {
    if (!Object.prototype.hasOwnProperty.call(value, field)) fail('Catalog record is missing a required field.');
  }
  if (typeof value.accessionNumber !== 'string' || !ACCESSION.test(value.accessionNumber.trim())) fail('Accession number must contain 2–64 valid characters.');
  if (typeof value.title !== 'string' || !value.title.trim() || value.title.trim().length > 240) fail('Title must contain 1–240 characters.');
  if (typeof value.materialType !== 'string' || !MATERIAL_TYPES.has(value.materialType)) fail('Unsupported library material type.');
  const creators = boundedList(value.creators, 'Creators', 20);
  const subjects = value.subjects === undefined ? [] : boundedList(value.subjects, 'Subjects', 30);
  const result: LibraryCatalogEntry = {
    tenantId: trustedTenantId,
    accessionNumber: value.accessionNumber.trim(),
    title: value.title.trim(),
    creators,
    materialType: value.materialType as LibraryMaterialType,
    subjects,
  };
  if (value.isbn !== undefined) {
    if (typeof value.isbn !== 'string' || !value.isbn.trim() || !validIsbn(value.isbn.trim())) fail('ISBN must have a valid ISBN-10 or ISBN-13 checksum.');
    result.isbn = value.isbn.trim().replace(/-/g, '').toUpperCase();
  }
  if (value.publicationYear !== undefined) {
    const year = value.publicationYear;
    if (typeof year !== 'number' || !Number.isInteger(year) || year < 1400 || year > new Date().getUTCFullYear() + 1) fail('Publication year is outside the supported range.');
    result.publicationYear = year;
  }
  Object.freeze(result.creators);
  Object.freeze(result.subjects);
  return Object.freeze(result);
}
