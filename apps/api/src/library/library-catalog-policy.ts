import { BadRequestException } from '@nestjs/common';
import { types as utilTypes } from 'node:util';

export interface LibraryCatalogEntry {
  tenantId: string;
  title: string;
  creators: string[];
  subjects: string[];
  isbn?: string;
  classification?: string;
  publicationYear?: number;
}

const FIELDS = ['accessionNumber', 'title', 'creators', 'materialType', 'isbn', 'subjects', 'publicationYear'] as const;\nconst ACCESSION = /^[A-Za-z0-9][A-Za-z0-9._/-]{1,63}$/;\nconst MATERIAL_TYPES = new Set(['book', 'journal', 'thesis', 'media', 'digital']);
const IDENTIFIER = /^[A-Za-z0-9][A-Za-z0-9._:/-]{0,127}$/;
const ISBN_10 = /^(?:[0-9]{9}[0-9X])$/;
const ISBN_13 = /^(?:97[89][0-9]{10})$/;
const MAX_CREATORS = 32;
const MAX_SUBJECTS = 64;

function fail(message: string): never {
  throw new BadRequestException(message);
}

function snapshotRecord(value: unknown): Record<string, unknown> {
  // Check Proxy-ness before any reflective operation: Array.isArray throws for a revoked Proxy.
  if (!value || typeof value !== 'object' || utilTypes.isProxy(value) || Array.isArray(value)) {
    fail('Catalog entry must be a non-proxy plain object.');
  }
  try {
    const prototype = Object.getPrototypeOf(value);
    if (prototype !== Object.prototype && prototype !== null) fail('Catalog entry must be a plain object.');
    const keys = Reflect.ownKeys(value);
    if (keys.some(key => typeof key !== 'string' || !FIELDS.includes(key as typeof FIELDS[number]))) {
      fail('Catalog entry contains unsupported fields.');
    }
    const result: Record<string, unknown> = Object.create(null) as Record<string, unknown>;
    for (const key of keys as string[]) {
      const descriptor = Object.getOwnPropertyDescriptor(value, key);
      if (!descriptor || !descriptor.enumerable || !Object.prototype.hasOwnProperty.call(descriptor, 'value')) {
        fail('Catalog entry cannot contain accessors or non-enumerable properties.');
      }
      result[key] = descriptor.value;
    }
    return result;
  } catch (error) {
    if (error instanceof BadRequestException) throw error;
    fail('Catalog entry must be safely readable.');
  }
}

function boundedText(value: unknown, field: string, maximum: number): string {
  if (typeof value !== 'string' || value.trim() !== value || value.length < 1 || value.length > maximum ||
      Array.from(value).some(character => {
        const code = character.charCodeAt(0);
        return code <= 0x1f || code === 0x7f;
      })) {
    fail(field + ' must be non-empty trimmed text within its length limit.');
  }
  return value;
}

function boundedList(value: unknown, field: string, maximumItems: number, maximumLength: number): string[] {
  // utilTypes.isProxy is safe for revoked proxies; Array.isArray is not.
  if (utilTypes.isProxy(value) || !Array.isArray(value)) {
    fail(field + ' must be a plain array.');
  }
  try {
    if (Object.getPrototypeOf(value) !== Array.prototype) fail(field + ' must be a plain array.');
    const lengthDescriptor = Object.getOwnPropertyDescriptor(value, 'length');
    if (!lengthDescriptor || !Object.prototype.hasOwnProperty.call(lengthDescriptor, 'value') ||
        !Number.isSafeInteger(lengthDescriptor.value) || lengthDescriptor.value < 0 ||
        lengthDescriptor.value > maximumItems) fail(field + ' has an invalid size.');
    const length = lengthDescriptor.value as number;
    const keys = Reflect.ownKeys(value);
    if (keys.length !== length + 1 || keys.some(key => key !== 'length' &&
        (typeof key !== 'string' || !/^(0|[1-9][0-9]*)$/.test(key) || Number(key) >= length))) {
      fail(field + ' must be dense and contain no extra properties.');
    }
    const result: string[] = [];
    const seen = new Set<string>();
    for (let index = 0; index < length; index += 1) {
      const descriptor = Object.getOwnPropertyDescriptor(value, String(index));
      if (!descriptor || !descriptor.enumerable || !Object.prototype.hasOwnProperty.call(descriptor, 'value')) {
        fail(field + ' cannot contain accessors or sparse entries.');
      }
      const item = boundedText(descriptor.value, field + ' item', maximumLength);
      const normalized = item.toLocaleLowerCase('en');
      if (seen.has(normalized)) fail(field + ' cannot contain duplicates.');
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
  const compact = value.replace(/[ -]/g, '');
  if (ISBN_10.test(compact)) {
    const sum = Array.from(compact).reduce((total, character, index) =>
      total + (character === 'X' ? 10 : Number(character)) * (10 - index), 0);
    return sum % 11 === 0;
  }
  if (ISBN_13.test(compact)) {
    const digits = Array.from(compact, Number);
    const sum = digits.slice(0, 12).reduce((total, digit, index) => total + digit * (index % 2 === 0 ? 1 : 3), 0);
    return (10 - (sum % 10)) % 10 === digits[12];
  }
  return false;
}

/**
 * Validates and detaches catalog command data before persistence or event use.
 * Tenant ownership is supplied exclusively by the verified request context.
 * This is a policy boundary, not a persistence or circulation implementation.
 */
export function snapshotLibraryCatalogEntry(input: unknown, trustedTenantId: unknown): LibraryCatalogEntry {
  if (typeof trustedTenantId !== 'string' || !IDENTIFIER.test(trustedTenantId)) {
    fail('A verified tenant identifier is required.');
  }
  const value = snapshotRecord(input);
  const title = boundedText(value.title, 'title', 500);
  const creators = boundedList(value.creators, 'creators', MAX_CREATORS, 200);
  const subjects = boundedList(value.subjects, 'subjects', MAX_SUBJECTS, 120);
  const result: LibraryCatalogEntry = { tenantId: trustedTenantId, title, creators, subjects };

  if (value.isbn !== undefined) {
    const isbn = boundedText(value.isbn, 'isbn', 32);
    if (!validIsbn(isbn)) fail('isbn must be a valid ISBN-10 or ISBN-13.');
    result.isbn = isbn.replace(/-/g, '').toUpperCase();
  }
  if (value.classification !== undefined) {
    const classification = boundedText(value.classification, 'classification', 64);
    if (!IDENTIFIER.test(classification)) fail('classification is invalid.');
    result.classification = classification;
  }
  if (value.publicationYear !== undefined) {
    const year = value.publicationYear;
    const currentYear = new Date().getUTCFullYear();
    if (typeof year !== 'number' || !Number.isSafeInteger(year) || year < 1400 || year > currentYear + 1) {
      fail('publicationYear is outside the supported range.');
    }
    result.publicationYear = year;
  }
  Object.freeze(result.creators);
  Object.freeze(result.subjects);
  return Object.freeze(result);
}
