import type {
  ClientSession, DeleteResult, Document, Filter, InsertOneResult, OptionalUnlessRequiredId,
  Projection, Sort, UpdateFilter, UpdateResult
} from 'mongodb';
import {
  TenantScopedCollection, TenantScopedFindCursor, type TenantDocument
} from '../database/tenant-scoped-collection';

export type TenantOwnedDocument = TenantDocument;

type RegistryDocument = TenantDocument & {
  resourceId: string;
  resourceType: string;
  status: string;
  attributes?: Record<string, unknown>;
  parentResourceType?: string;
  parentResourceId?: string;
  createdBy?: string;
  updatedBy?: string;
  createdAt?: Date;
  updatedAt?: Date;
};

const RESOURCE_TYPE_TO_DB: Readonly<Record<string, string>> = Object.freeze({
  academic_program: 'program',
  organization: 'institution'
});
const RESOURCE_TYPE_FROM_DB: Readonly<Record<string, string>> = Object.freeze({
  program: 'academic_program',
  institution: 'organization'
});
const ATTRIBUTE_FIELDS = new Set([
  'code', 'visibility', 'level', 'academicYear', 'termCode', 'deliveryMode',
  'published', 'parentResourceId', 'displayName', 'studentResourceId',
  'studentNumber', 'revision', 'description'
]);

function mapResourceType(value: unknown): unknown {
  if (typeof value === 'string') return RESOURCE_TYPE_TO_DB[value] ?? value;
  if (Array.isArray(value)) return value.map(mapResourceType);
  if (value && typeof value === 'object' && !(value instanceof Date)) {
    const mapped: Record<string, unknown> = {};
    for (const [operator, nested] of Object.entries(value)) mapped[operator] = mapResourceType(nested);
    return mapped;
  }
  return value;
}

function mapStatus(value: unknown): unknown {
  if (typeof value === 'string') {
    if (value === 'active') return 'ACTIVE';
    if (value === 'archived') return 'ARCHIVED';
    return value;
  }
  if (Array.isArray(value)) return value.map(mapStatus);
  if (value && typeof value === 'object' && !(value instanceof Date)) {
    const mapped: Record<string, unknown> = {};
    for (const [operator, nested] of Object.entries(value)) mapped[operator] = mapStatus(nested);
    return mapped;
  }
  return value;
}

function mapRegistryField(key: string): string {
  if (key === '_id') return 'resourceId';
  if (key === 'displayName') return 'attributes.displayName';
  if (key === 'studentResourceId') return 'attributes.studentResourceId';
  if (key === 'revision') return 'attributes.revision';
  return key;
}

function mapRegistryFilter(filter: Record<string, unknown>): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(filter)) {
    if (key === '$and' || key === '$or' || key === '$nor') {
      result[key] = Array.isArray(value) ? value.map(item =>
        item && typeof item === 'object' ? mapRegistryFilter(item as Record<string, unknown>) : item) : value;
      continue;
    }
    const mappedKey = mapRegistryField(key);
    result[mappedKey] = key === 'resourceType' || key === 'parentResourceType'
      ? mapResourceType(value)
      : key === 'status' ? mapStatus(value) : value;
  }
  return result;
}

function mapRegistryUpdate(update: UpdateFilter<RegistryDocument> | Partial<RegistryDocument>): UpdateFilter<RegistryDocument> {
  const source = update as Record<string, unknown>;
  const result: Record<string, unknown> = {};
  for (const [operator, value] of Object.entries(source)) {
    if (operator.startsWith('$') && value && typeof value === 'object' && !Array.isArray(value)) {
      const mappedFields: Record<string, unknown> = {};
      for (const [key, fieldValue] of Object.entries(value as Record<string, unknown>)) {
        const mappedKey = mapRegistryField(key);
        mappedFields[mappedKey] = key === 'resourceType' || key === 'parentResourceType'
          ? mapResourceType(fieldValue)
          : key === 'status' ? mapStatus(fieldValue) : fieldValue;
      }
      result[operator] = mappedFields;
    } else {
      const mappedKey = mapRegistryField(operator);
      result[mappedKey] = operator === 'resourceType' || operator === 'parentResourceType'
        ? mapResourceType(value)
        : operator === 'status' ? mapStatus(value) : value;
    }
  }
  return result as UpdateFilter<RegistryDocument>;
}

function mapRegistryProjection(projection: Projection<unknown>): Projection<RegistryDocument> {
  const mapped: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(projection as Record<string, unknown>)) {
    mapped[mapRegistryField(key)] = value;
  }
  return mapped as Projection<RegistryDocument>;
}

function mapRegistrySort(sort: Sort): Sort {
  const mapped: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(sort as Record<string, unknown>)) {
    mapped[mapRegistryField(key)] = value;
  }
  return mapped as Sort;
}

function toDomainRegistryDocument(document: RegistryDocument): Record<string, unknown> {
  const attributes = document.attributes ?? {};
  const resourceType = typeof document.resourceType === 'string'
    ? RESOURCE_TYPE_FROM_DB[document.resourceType] ?? document.resourceType : document.resourceType;
  const parentResourceType = typeof document.parentResourceType === 'string'
    ? RESOURCE_TYPE_FROM_DB[document.parentResourceType] ?? document.parentResourceType : document.parentResourceType;
  return {
    ...document,
    _id: document.resourceId,
    resourceType,
    status: document.status === 'ACTIVE' ? 'active' : document.status === 'ARCHIVED' ? 'archived' : document.status,
    displayName: typeof attributes.displayName === 'string' ? attributes.displayName : typeof attributes.code === 'string' ? attributes.code : document.resourceId,
    ...(parentResourceType ? { parentResourceType } : {}),
    ...(document.parentResourceId ? { parentResourceId: document.parentResourceId } : {}),
    ...(typeof attributes.studentResourceId === 'string' ? { studentResourceId: attributes.studentResourceId } : {}),
    createdBy: document.createdBy ?? 'system',
    createdAt: document.createdAt ?? new Date(0),
    updatedAt: document.updatedAt ?? document.createdAt ?? new Date(0)
  };
}

function toDatabaseRegistryDocument(document: Record<string, unknown>): Record<string, unknown> {
  const attributes: Record<string, unknown> = {};
  const supplied = document.attributes && typeof document.attributes === 'object'
    ? document.attributes as Record<string, unknown> : {};
  for (const [key, value] of Object.entries(supplied)) {
    if (ATTRIBUTE_FIELDS.has(key)) attributes[key] = value;
  }
  for (const key of ATTRIBUTE_FIELDS) {
    if (document[key] !== undefined) attributes[key] = document[key];
  }
  const resourceId = typeof document.resourceId === 'string' ? document.resourceId : document._id;
  const result: Record<string, unknown> = {
    resourceId,
    resourceType: mapResourceType(document.resourceType),
    status: mapStatus(document.status),
    attributes,
    createdAt: document.createdAt instanceof Date ? document.createdAt : new Date(),
    updatedAt: document.updatedAt instanceof Date ? document.updatedAt : new Date()
  };
  if (typeof document.parentResourceType === 'string') result.parentResourceType = mapResourceType(document.parentResourceType);
  if (typeof document.parentResourceId === 'string') {
    result.parentResourceId = document.parentResourceId;
    attributes.parentResourceId = document.parentResourceId;
  }
  if (typeof document.createdBy === 'string') result.createdBy = document.createdBy;
  if (typeof document.updatedBy === 'string') result.updatedBy = document.updatedBy;
  return result;
}

export interface TenantMongoFindCursor<T> {
  sort(sort: Sort): this;
  limit(limit: number): this;
  project(projection: Projection<T>): this;
  toArray(): Promise<T[]>;
}

class MappedRegistryCursor<T extends TenantOwnedDocument> implements TenantMongoFindCursor<T> {
  constructor(private readonly cursor: TenantScopedFindCursor<RegistryDocument>) {}
  sort(sort: Sort): this { this.cursor.sort(mapRegistrySort(sort)); return this; }
  limit(limit: number): this { this.cursor.limit(limit); return this; }
  project(projection: Projection<T>): this { this.cursor.project(mapRegistryProjection(projection)); return this; }
  async toArray(): Promise<T[]> {
    return (await this.cursor.toArray()).map(document => toDomainRegistryDocument(document) as T);
  }
}

/** Domain-compatible collection facade; tenant scope is always enforced by the underlying collection. */
export class TenantMongoCollection<T extends TenantOwnedDocument> {
  constructor(
    private readonly collection: TenantScopedCollection<T>,
    private readonly collectionName = ''
  ) {}

  private get isResourceRegistry(): boolean { return this.collectionName === 'tenant_resource_registry'; }

  async findOne(filter: Filter<T> = {} as Filter<T>, session?: ClientSession): Promise<T | null> {
    const query = this.isResourceRegistry
      ? mapRegistryFilter(filter as Record<string, unknown>) as Filter<T> : filter;
    const result = await this.collection.findOne(query, session ? { session } : undefined);
    if (!result || !this.isResourceRegistry) return result;
    return toDomainRegistryDocument(result as unknown as RegistryDocument) as T;
  }

  find(filter: Filter<T> = {} as Filter<T>, session?: ClientSession): TenantMongoFindCursor<T> {
    const query = this.isResourceRegistry
      ? mapRegistryFilter(filter as Record<string, unknown>) as Filter<T> : filter;
    const cursor = this.collection.find(query, session ? { session } : undefined);
    return this.isResourceRegistry
      ? new MappedRegistryCursor<T>(cursor as unknown as TenantScopedFindCursor<RegistryDocument>)
      : cursor;
  }

  countDocuments(filter: Filter<T> = {} as Filter<T>, session?: ClientSession): Promise<number> {
    const query = this.isResourceRegistry
      ? mapRegistryFilter(filter as Record<string, unknown>) as Filter<T> : filter;
    return this.collection.countDocuments(query, session ? { session } : undefined);
  }

  insertOne(document: OptionalUnlessRequiredId<T>, session?: ClientSession): Promise<InsertOneResult<T>> {
    const mapped = this.isResourceRegistry
      ? toDatabaseRegistryDocument(document as unknown as Record<string, unknown>) as OptionalUnlessRequiredId<T>
      : document;
    return this.collection.insertOne(mapped, session ? { session } : undefined);
  }

  updateOne(filter: Filter<T>, update: UpdateFilter<T>, session?: ClientSession): Promise<UpdateResult<T>> {
    const query = this.isResourceRegistry
      ? mapRegistryFilter(filter as Record<string, unknown>) as Filter<T> : filter;
    const change = this.isResourceRegistry
      ? mapRegistryUpdate(update as UpdateFilter<RegistryDocument>) as UpdateFilter<T> : update;
    return this.collection.updateOne(query, change, session ? { session } : undefined);
  }

  deleteOne(filter: Filter<T>, session?: ClientSession): Promise<DeleteResult> {
    const query = this.isResourceRegistry
      ? mapRegistryFilter(filter as Record<string, unknown>) as Filter<T> : filter;
    return this.collection.deleteOne(query, session ? { session } : undefined);
  }
}
