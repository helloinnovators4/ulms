import { BadRequestException } from '@nestjs/common';
import { snapshotLibraryCatalogEntry } from './library-catalog-policy';

const tenant = 'university-001';
const valid = () => ({
  accessionNumber: 'LIB-0001',
  title: 'Foundations of Information Systems',
  creators: ['A. Author'],
  materialType: 'book',
  subjects: ['Information systems', 'Higher education'],
  isbn: '9780306406157',
  publicationYear: 2024,
});

describe('LIB-001 catalog input policy', () => {
  it('detaches catalog data and binds ownership to trusted tenant context', () => {
    const input = valid();
    const result = snapshotLibraryCatalogEntry(input, tenant);
    input.creators[0] = 'Changed after validation';
    expect(result.tenantId).toBe(tenant);
    expect(result.accessionNumber).toBe('LIB-0001');
    expect(result.materialType).toBe('book');
    expect(result.creators).toEqual(['A. Author']);
    expect(Object.isFrozen(result)).toBe(true);
    expect(Object.isFrozen(result.creators)).toBe(true);
  });

  it('rejects caller-supplied tenant ownership and unknown fields', () => {
    expect(() => snapshotLibraryCatalogEntry({ ...valid(), tenantId: 'other-tenant' }, tenant)).toThrow(BadRequestException);
    expect(() => snapshotLibraryCatalogEntry({ ...valid(), isAvailable: true }, tenant)).toThrow(BadRequestException);
  });

  it('requires the primary create fields and supported material types', () => {
    for (const field of ['accessionNumber', 'title', 'creators', 'materialType']) {
      const input = valid();
      delete (input as Record<string, unknown>)[field];
      expect(() => snapshotLibraryCatalogEntry(input, tenant)).toThrow(BadRequestException);
    }
    for (const materialType of ['book', 'journal', 'thesis', 'media', 'digital']) {
      expect(snapshotLibraryCatalogEntry({ ...valid(), materialType }, tenant).materialType).toBe(materialType);
    }
    expect(() => snapshotLibraryCatalogEntry({ ...valid(), materialType: 'other' }, tenant)).toThrow(BadRequestException);
    expect(() => snapshotLibraryCatalogEntry({ ...valid(), accessionNumber: 'x' }, tenant)).toThrow(BadRequestException);
    expect(() => snapshotLibraryCatalogEntry({ ...valid(), title: 'T'.repeat(241) }, tenant)).toThrow(BadRequestException);
  });

  it('rejects proxies before invoking hostile reflection traps', () => {
    let invoked = false;
    const hostile = new Proxy(valid(), {
      ownKeys() { invoked = true; throw new Error('trap'); },
      getPrototypeOf() { invoked = true; throw new Error('trap'); },
    });
    expect(() => snapshotLibraryCatalogEntry(hostile, tenant)).toThrow(BadRequestException);
    expect(invoked).toBe(false);
  });

  it('rejects accessors without executing getters', () => {
    let invoked = false;
    const input = valid();
    Object.defineProperty(input, 'title', { enumerable: true, get() { invoked = true; throw new Error('getter'); } });
    expect(() => snapshotLibraryCatalogEntry(input, tenant)).toThrow(BadRequestException);
    expect(invoked).toBe(false);
  });

  it('rejects sparse, duplicate and oversized creator/subject arrays', () => {
    const sparse = ['A. Author'];
    sparse.length = 2;
    expect(() => snapshotLibraryCatalogEntry({ ...valid(), creators: sparse }, tenant)).toThrow(BadRequestException);
    expect(() => snapshotLibraryCatalogEntry({ ...valid(), subjects: ['Duplicate', 'duplicate'] }, tenant)).toThrow(BadRequestException);
    expect(() => snapshotLibraryCatalogEntry({ ...valid(), creators: Array(21).fill('Creator') }, tenant)).toThrow(BadRequestException);
    expect(() => snapshotLibraryCatalogEntry({ ...valid(), subjects: Array(31).fill('Subject') }, tenant)).toThrow(BadRequestException);
  });

  it('rejects revoked record and nested-array proxies', () => {
    const revokedRecord = Proxy.revocable(valid(), {});
    revokedRecord.revoke();
    expect(() => snapshotLibraryCatalogEntry(revokedRecord.proxy, tenant)).toThrow(BadRequestException);
    const revokedCreators = Proxy.revocable(['A. Author'], {});
    revokedCreators.revoke();
    expect(() => snapshotLibraryCatalogEntry({ ...valid(), creators: revokedCreators.proxy }, tenant)).toThrow(BadRequestException);
  });

  it('matches primary empty-list and trimmed-text semantics', () => {
    const result = snapshotLibraryCatalogEntry({ ...valid(), creators: [], subjects: [' subject '] }, tenant);
    expect(result.creators).toEqual([]);
    expect(result.subjects).toEqual(['subject']);
    expect(result.accessionNumber).toBe('LIB-0001');
  });

  it('validates ISBN checksums and publication year bounds', () => {
    expect(() => snapshotLibraryCatalogEntry({ ...valid(), isbn: '9780306406158' }, tenant)).toThrow(BadRequestException);
    expect(snapshotLibraryCatalogEntry({ ...valid(), isbn: '0-306-40615-x' }, tenant).isbn).toBe('030640615X');
    expect(() => snapshotLibraryCatalogEntry({ ...valid(), publicationYear: 1200 }, tenant)).toThrow(BadRequestException);
  });
});
