import { Injectable } from '@nestjs/common';
import type { ClientSession } from 'mongodb';
import { MongoDatabaseService } from './mongo-database.service';

/** Compatibility facade for domain services migrated from the platform service layer. */
@Injectable()
export class MongoService {
  constructor(private readonly database: MongoDatabaseService) {}

  withTransaction<T>(operation: (session: ClientSession) => Promise<T>): Promise<T> {
    return this.database.withTenantTransaction(operation);
  }
}
