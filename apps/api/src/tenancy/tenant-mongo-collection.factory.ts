import { Injectable, Scope } from '@nestjs/common';
import { MongoDatabaseService } from '../database/mongo-database.service';
import { TenantRequestContext } from '../security/tenant-request-context';
import { TenantMongoCollection, type TenantOwnedDocument } from './tenant-mongo-collection';

/** Creates domain collections only from the verified request tenant capability. */
@Injectable({ scope: Scope.REQUEST })
export class TenantMongoCollectionFactory {
  constructor(
    private readonly database: MongoDatabaseService,
    private readonly tenantContext: TenantRequestContext
  ) {}

  forCollection<T extends TenantOwnedDocument>(name: string): TenantMongoCollection<T> {
    if (!/^[a-z][a-z0-9_]{1,63}$/.test(name)) {
      throw new Error('A valid tenant collection name is required');
    }
    return new TenantMongoCollection<T>(this.database.tenantCollection<T>(name, this.tenantContext), name);
  }
}
