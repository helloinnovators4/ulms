import type {
  ClientSession, DeleteResult, Filter, InsertOneResult, OptionalUnlessRequiredId, UpdateFilter, UpdateResult
} from 'mongodb';
import { TenantScopedCollection, TenantScopedFindCursor, type TenantDocument } from '../database/tenant-scoped-collection';

export type TenantOwnedDocument = TenantDocument;

/** Domain-compatible interface that still delegates every operation to the restricted tenant collection. */
export class TenantMongoCollection<T extends TenantOwnedDocument> {
  constructor(private readonly collection: TenantScopedCollection<T>) {}

  findOne(filter: Filter<T> = {} as Filter<T>, session?: ClientSession): Promise<T | null> {
    return this.collection.findOne(filter, session ? { session } : undefined);
  }

  find(filter: Filter<T> = {} as Filter<T>, session?: ClientSession): TenantScopedFindCursor<T> {
    return this.collection.find(filter, session ? { session } : undefined);
  }

  countDocuments(filter: Filter<T> = {} as Filter<T>, session?: ClientSession): Promise<number> {
    return this.collection.countDocuments(filter, session ? { session } : undefined);
  }

  insertOne(document: OptionalUnlessRequiredId<T>, session?: ClientSession): Promise<InsertOneResult<T>> {
    return this.collection.insertOne(document, session ? { session } : undefined);
  }

  updateOne(filter: Filter<T>, update: UpdateFilter<T>, session?: ClientSession): Promise<UpdateResult<T>> {
    return this.collection.updateOne(filter, update, session ? { session } : undefined);
  }

  deleteOne(filter: Filter<T>, session?: ClientSession): Promise<DeleteResult> {
    return this.collection.deleteOne(filter, session ? { session } : undefined);
  }
}
