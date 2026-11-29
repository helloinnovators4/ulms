import { Collection, Document } from 'mongodb';
import { TenantScopedCollection } from './tenant-scoped-collection';

interface ExampleDocument extends Document {
  tenantId: string;
  name: string;
}

describe('TenantScopedCollection', () => {
  const makeCollection = () => ({
    find: jest.fn().mockReturnValue({ toArray: jest.fn() }),
    findOne: jest.fn().mockResolvedValue(null),
    countDocuments: jest.fn().mockResolvedValue(0),
    insertOne: jest.fn().mockResolvedValue({ acknowledged: true, insertedId: 'id' }),
    updateOne: jest.fn().mockResolvedValue({ acknowledged: true, matchedCount: 0, modifiedCount: 0 }),
    deleteOne: jest.fn().mockResolvedValue({ acknowledged: true, deletedCount: 0 }),
  });
  const scope = { $and: [{ name: 'record' }, { tenantId: 'tenant-a' }] };

  it('adds an immutable tenant predicate to reads', async () => {
    const raw = makeCollection();
    const repository = new TenantScopedCollection(raw as unknown as Collection<ExampleDocument>, 'tenant-a');
    await repository.findOne({ name: 'record' });
    expect(raw.findOne).toHaveBeenCalledWith(scope, undefined);
    await repository.countDocuments({ name: 'record' });
    expect(raw.countDocuments).toHaveBeenCalledWith(scope);
    repository.find({ name: 'record' });
    expect(raw.find).toHaveBeenCalledWith(scope, undefined);
  });

  it('prevents a caller-supplied tenant filter from widening access', async () => {
    const raw = makeCollection();
    const repository = new TenantScopedCollection(raw as unknown as Collection<ExampleDocument>, 'tenant-a');
    await repository.findOne({ $or: [{ tenantId: 'tenant-b' }, { name: 'record' }] });
    expect(raw.findOne).toHaveBeenCalledWith({
      $and: [{ $or: [{ tenantId: 'tenant-b' }, { name: 'record' }] }, { tenantId: 'tenant-a' }],
    }, undefined);
  });

  it('stamps the verified tenant on inserts', async () => {
    const raw = makeCollection();
    const repository = new TenantScopedCollection(raw as unknown as Collection<ExampleDocument>, 'tenant-a');
    await repository.insertOne({ name: 'record', tenantId: 'tenant-a' });
    expect(raw.insertOne).toHaveBeenCalledWith({ name: 'record', tenantId: 'tenant-a' });
    await expect(repository.insertOne({ name: 'forged', tenantId: 'tenant-b' })).rejects.toThrow(
      'Document tenant does not match the verified tenant context',
    );
  });

  it('prevents tenant ownership changes through updates', async () => {
    const raw = makeCollection();
    const repository = new TenantScopedCollection(raw as unknown as Collection<ExampleDocument>, 'tenant-a');
    expect(() => repository.updateOne({ name: 'record' }, { $set: { tenantId: 'tenant-b' } })).toThrow(
      'Tenant ownership cannot be changed by an update',
    );
    expect(() => repository.updateOne({ name: 'record' }, { $rename: { name: 'tenantId' } })).toThrow(
      'Tenant ownership cannot be renamed by an update',
    );
    expect(raw.updateOne).not.toHaveBeenCalled();
  });

  it('rejects replacement updates and blank tenant scopes', () => {
    const raw = makeCollection();
    const repository = new TenantScopedCollection(raw as unknown as Collection<ExampleDocument>, 'tenant-a');
    expect(() => repository.updateOne({ name: 'record' }, { name: 'replacement' } as never)).toThrow(
      'Replacement updates are not supported by tenant-scoped collections',
    );
    expect(() => new TenantScopedCollection(raw as unknown as Collection<ExampleDocument>, '  ')).toThrow(
      'A verified, non-empty tenant ID is required',
    );
  });

  it('adds tenant scope to writes and deletes', async () => {
    const raw = makeCollection();
    const repository = new TenantScopedCollection(raw as unknown as Collection<ExampleDocument>, 'tenant-a');
    await repository.updateOne({ name: 'record' }, { $set: { name: 'updated' } });
    expect(raw.updateOne).toHaveBeenCalledWith(scope, { $set: { name: 'updated' } }, undefined);
    await repository.deleteOne({ name: 'record' });
    expect(raw.deleteOne).toHaveBeenCalledWith(scope, undefined);
  });
});
