import { Collection, Document } from 'mongodb';
import { TenantScopedCollection } from './tenant-scoped-collection';
import { TenantRequestContext } from '../security/tenant-request-context';

interface ExampleDocument extends Document {
  tenantId: string;
  name: string;
}

describe('TenantScopedCollection', () => {
  const makeCollection = () => ({
    find: jest.fn().mockReturnValue({
      toArray: jest.fn().mockResolvedValue([]),
      limit: jest.fn().mockReturnThis(),
      sort: jest.fn().mockReturnThis(),
    }),
    findOne: jest.fn().mockResolvedValue(null),
    countDocuments: jest.fn().mockResolvedValue(0),
    insertOne: jest.fn().mockResolvedValue({ acknowledged: true, insertedId: 'id' }),
    updateOne: jest.fn().mockResolvedValue({ acknowledged: true, matchedCount: 0, modifiedCount: 0 }),
    deleteOne: jest.fn().mockResolvedValue({ acknowledged: true, deletedCount: 0 }),
  });
  const scope = { $and: [{ name: 'record' }, { tenantId: 'tenant-a' }] };
  const verifiedContext = () => {
    const context = new TenantRequestContext();
    context.establishVerifiedMembership({ actorId: 'actor-1', tenantId: 'tenant-a', membershipId: 'membership-1', roleIds: ['student'] });
    return context;
  };

  it('adds an immutable tenant predicate to reads', async () => {
    const raw = makeCollection();
    const repository = new TenantScopedCollection(raw as unknown as Collection<ExampleDocument>, verifiedContext());
    await repository.findOne({ name: 'record' });
    expect(raw.findOne).toHaveBeenCalledWith(scope, undefined);
    await repository.countDocuments({ name: 'record' });
    expect(raw.countDocuments).toHaveBeenCalledWith(scope);
    repository.find({ name: 'record' });
    expect(raw.find).toHaveBeenCalledWith(scope, undefined);
  });

  it('bounds cursor materialization to a default page when no limit is supplied', async () => {
    const raw = makeCollection();
    const repository = new TenantScopedCollection(raw as unknown as Collection<ExampleDocument>, verifiedContext());
    const cursor = repository.find({ name: 'record' });
    await cursor.toArray();
    const nativeCursor = raw.find.mock.results[0].value;
    expect(nativeCursor.limit).toHaveBeenCalledWith(200);
    expect(nativeCursor.toArray).toHaveBeenCalledTimes(1);
  });

  it('preserves an explicit bounded cursor page size', async () => {
    const raw = makeCollection();
    const repository = new TenantScopedCollection(raw as unknown as Collection<ExampleDocument>, verifiedContext());
    const cursor = repository.find({ name: 'record' }).sort({ name: 1 }).limit(201);
    await cursor.toArray();
    const nativeCursor = raw.find.mock.results[0].value;
    expect(nativeCursor.limit).toHaveBeenCalledWith(201);
    expect(nativeCursor.toArray).toHaveBeenCalledTimes(1);
  });

  it('rejects invalid or excessive cursor limits before materialization', async () => {
    const raw = makeCollection();
    const repository = new TenantScopedCollection(raw as unknown as Collection<ExampleDocument>, verifiedContext());
    const cursor = repository.find({ name: 'record' });
    for (const value of [0, -1, 1.5, 501, Number.NaN]) {
      expect(() => cursor.limit(value)).toThrow('Tenant-scoped read limit must be an integer between 1 and 500');
    }
    const nativeCursor = raw.find.mock.results[0].value;
    expect(nativeCursor.limit).not.toHaveBeenCalled();
    await cursor.toArray();
    expect(nativeCursor.limit).toHaveBeenCalledWith(200);
  });

  it('does not expose the raw collection or mutable tenant scope', () => {
    const raw = makeCollection();
    const repository = new TenantScopedCollection(raw as unknown as Collection<ExampleDocument>, verifiedContext());
    expect(Object.keys(repository)).toEqual([]);
    expect('collection' in repository).toBe(false);
    expect('tenantId' in repository).toBe(false);
  });

  it('does not expose the native cursor filter replacement API', () => {
    const raw = makeCollection();
    const repository = new TenantScopedCollection(raw as unknown as Collection<ExampleDocument>, verifiedContext());
    const cursor = repository.find({ name: 'record' });
    expect('filter' in cursor).toBe(false);
    expect(Object.keys(cursor)).toEqual([]);
    expect(Object.getOwnPropertyNames(Object.getPrototypeOf(cursor))).toEqual(
      expect.arrayContaining(['sort', 'limit', 'toArray']),
    );
    expect(Object.getOwnPropertyNames(Object.getPrototypeOf(cursor))).not.toContain('filter');
  });

  it('prevents a caller-supplied tenant filter from widening access', async () => {
    const raw = makeCollection();
    const repository = new TenantScopedCollection(raw as unknown as Collection<ExampleDocument>, verifiedContext());
    await repository.findOne({ $or: [{ tenantId: 'tenant-b' }, { name: 'record' }] });
    expect(raw.findOne).toHaveBeenCalledWith({
      $and: [{ $or: [{ tenantId: 'tenant-b' }, { name: 'record' }] }, { tenantId: 'tenant-a' }],
    }, undefined);
  });

  it('stamps the verified tenant on inserts', async () => {
    const raw = makeCollection();
    const repository = new TenantScopedCollection(raw as unknown as Collection<ExampleDocument>, verifiedContext());
    await repository.insertOne({ name: 'record', tenantId: 'tenant-a' });
    expect(raw.insertOne).toHaveBeenCalledWith({ name: 'record', tenantId: 'tenant-a' });
    await expect(repository.insertOne({ name: 'forged', tenantId: 'tenant-b' })).rejects.toThrow(
      'Document tenant does not match the verified tenant context',
    );
  });

  it('forwards MongoDB insert options, including the transaction session', async () => {
    const raw = makeCollection();
    const repository = new TenantScopedCollection(raw as unknown as Collection<ExampleDocument>, verifiedContext());
    const session = { id: 'transaction-session' } as never;
    await repository.insertOne({ name: 'record', tenantId: 'tenant-a' }, { session });
    expect(raw.insertOne).toHaveBeenCalledWith(
      { name: 'record', tenantId: 'tenant-a' },
      { session },
    );
    await expect(repository.insertOne({ name: 'forged', tenantId: 'tenant-b' }, { session })).rejects.toThrow(
      'Document tenant does not match the verified tenant context',
    );
  });

  it('prevents tenant ownership changes through updates', () => {
    const raw = makeCollection();
    const repository = new TenantScopedCollection(raw as unknown as Collection<ExampleDocument>, verifiedContext());
    expect(() => repository.updateOne({ name: 'record' }, { $set: { tenantId: 'tenant-b' } })).toThrow(
      'Tenant ownership cannot be changed by an update',
    );
    expect(() => repository.updateOne({ name: 'record' }, { $rename: { name: 'tenantId' } })).toThrow(
      'Tenant ownership cannot be renamed by an update',
    );
    expect(raw.updateOne).not.toHaveBeenCalled();
  });

  it('rejects construction without an established verified request context', () => {
    const raw = makeCollection();
    expect(() => new TenantScopedCollection(raw as unknown as Collection<ExampleDocument>, new TenantRequestContext())).toThrow(
      'A verified tenant request context is required',
    );
    expect(() => new TenantScopedCollection(raw as unknown as Collection<ExampleDocument>, 'tenant-a' as never)).toThrow(
      'A verified tenant request context is required',
    );
  });

  it('rejects replacement updates', () => {
    const raw = makeCollection();
    const repository = new TenantScopedCollection(raw as unknown as Collection<ExampleDocument>, verifiedContext());
    expect(() => repository.updateOne({ name: 'record' }, { name: 'replacement' } as never)).toThrow(
      'Replacement updates are not supported by tenant-scoped collections',
    );
  });

  it('adds tenant scope to writes and deletes', async () => {
    const raw = makeCollection();
    const repository = new TenantScopedCollection(raw as unknown as Collection<ExampleDocument>, verifiedContext());
    await repository.updateOne({ name: 'record' }, { $set: { name: 'updated' } });
    expect(raw.updateOne).toHaveBeenCalledWith(scope, { $set: { name: 'updated' } }, undefined);
    await repository.deleteOne({ name: 'record' });
    expect(raw.deleteOne).toHaveBeenCalledWith(scope, undefined);
  });
});
