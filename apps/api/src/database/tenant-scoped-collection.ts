import { TenantRequestContext } from '../security/tenant-request-context';
import {
  Collection,
  CountDocumentsOptions,
  DeleteOptions,
  DeleteResult,
  Document,
  Filter,
  FindCursor,
  FindOptions,
  InsertOneOptions,
  InsertOneResult,
  OptionalUnlessRequiredId,
  UpdateFilter,
  UpdateOptions,
  UpdateResult,
  WithId,
} from 'mongodb';

export interface TenantDocument extends Document {
  tenantId: string;
}

const DEFAULT_TENANT_READ_LIMIT = 200;
const MAX_TENANT_READ_LIMIT = 500;

/**
 * Minimal tenant-scoped read cursor. The native MongoDB FindCursor exposes
 * filter(), which replaces its query and would allow callers to discard the
 * repository's enforced tenant predicate. Keep the native cursor in an
 * ECMAScript private field and expose only the read operations ULMS uses.
 *
 * Every materialized result is bounded: an omitted limit defaults to 200,
 * and explicit limits must be between 1 and 500.
 */
export class TenantScopedFindCursor<T extends TenantDocument> {
  #cursor: FindCursor<WithId<T>>;
  #limit?: number;

  constructor(cursor: FindCursor<WithId<T>>) {
    this.#cursor = cursor;
  }

  sort(...args: Parameters<FindCursor<WithId<T>>['sort']>): this {
    this.#cursor.sort(...args);
    return this;
  }

  limit(value: number): this {
    if (!Number.isInteger(value) || value < 1 || value > MAX_TENANT_READ_LIMIT) {
      throw new Error(`Tenant-scoped read limit must be an integer between 1 and ${MAX_TENANT_READ_LIMIT}`);
    }
    this.#cursor.limit(value);
    this.#limit = value;
    return this;
  }

  toArray(): Promise<WithId<T>[]> {
    if (this.#limit === undefined) this.#cursor.limit(DEFAULT_TENANT_READ_LIMIT);
    return this.#cursor.toArray();
  }
}

function assertTenantId(tenantId: string): string {
  if (typeof tenantId !== 'string' || tenantId.trim().length === 0) {
    throw new Error('A verified, non-empty tenant ID is required');
  }
  return tenantId.trim();
}

function isTenantPath(path: string): boolean {
  return path.split('.')[0] === 'tenantId';
}

function assertTenantImmutable(update: UpdateFilter<TenantDocument>): void {
  for (const [operator, values] of Object.entries(update)) {
    if (!operator.startsWith('$')) {
      throw new Error('Replacement updates are not supported by tenant-scoped collections');
    }
    if (values && typeof values === 'object') {
      for (const [path, value] of Object.entries(values)) {
        if (isTenantPath(path)) {
          throw new Error('Tenant ownership cannot be changed by an update');
        }
        if (operator === '$rename' && typeof value === 'string' && isTenantPath(value)) {
          throw new Error('Tenant ownership cannot be renamed by an update');
        }
      }
    }
  }
}

/**
 * Restricted MongoDB access for one verified tenant.
 *
 * The underlying Collection is intentionally private. This wrapper exposes
 * only operations that can enforce tenant predicates; aggregation, bulk,
 * replacement, and raw collection access must use separately reviewed APIs.
 */
export class TenantScopedCollection<T extends TenantDocument> {
  #collection: Collection<T>;
  #tenantId: string;

  constructor(collection: Collection<T>, tenantContext: TenantRequestContext) {
    if (!(tenantContext instanceof TenantRequestContext) || !tenantContext.isEstablished) {
      throw new Error('A verified tenant request context is required');
    }
    this.#collection = collection;
    this.#tenantId = assertTenantId(tenantContext.requireTenantId());
  }

  private scope(filter: Filter<T> = {} as Filter<T>): Filter<T> {
    return { $and: [filter, { tenantId: this.#tenantId }] } as Filter<T>;
  }

  find(filter: Filter<T> = {} as Filter<T>, options?: FindOptions): TenantScopedFindCursor<T> {
    return new TenantScopedFindCursor(this.#collection.find(this.scope(filter), options));
  }

  findOne(filter: Filter<T> = {} as Filter<T>, options?: FindOptions): Promise<T | null> {
    return this.#collection.findOne(this.scope(filter), options);
  }

  countDocuments(filter: Filter<T> = {} as Filter<T>, options?: CountDocumentsOptions): Promise<number> {
    return this.#collection.countDocuments(this.scope(filter), options);
  }

  async insertOne(document: OptionalUnlessRequiredId<T>, options?: InsertOneOptions): Promise<InsertOneResult<T>> {
    const suppliedTenant = (document as Partial<TenantDocument>).tenantId;
    if (suppliedTenant !== undefined && suppliedTenant !== this.#tenantId) {
      throw new Error('Document tenant does not match the verified tenant context');
    }
    const tenantDocument = { ...document, tenantId: this.#tenantId } as OptionalUnlessRequiredId<T>;
    return options
      ? this.#collection.insertOne(tenantDocument, options)
      : this.#collection.insertOne(tenantDocument);
  }

  updateOne(
    filter: Filter<T>,
    update: UpdateFilter<T>,
    options?: UpdateOptions,
  ): Promise<UpdateResult<T>> {
    assertTenantImmutable(update as UpdateFilter<TenantDocument>);
    return this.#collection.updateOne(this.scope(filter), update, options);
  }

  deleteOne(filter: Filter<T>, options?: DeleteOptions): Promise<DeleteResult> {
    return this.#collection.deleteOne(this.scope(filter), options);
  }
}
