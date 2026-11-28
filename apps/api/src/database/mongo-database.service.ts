import {
  Injectable,
  OnModuleDestroy,
  OnModuleInit,
  ServiceUnavailableException,
} from '@nestjs/common';
import { Collection, Db, MongoClient } from 'mongodb';
import { TenantDocument, TenantScopedCollection } from './tenant-scoped-collection';
import { TenantRequestContext } from '../security/tenant-request-context';

export interface TenantMembershipRecord extends TenantDocument {
  actorId: string; membershipId: string; status: 'ACTIVE' | 'SUSPENDED' | 'REVOKED';
  roleIds: string[]; validFrom?: Date; validUntil?: Date;
}

@Injectable()
export class MongoDatabaseService implements OnModuleInit, OnModuleDestroy {
  private client?: MongoClient;
  private database?: Db;

  get isReady(): boolean {
    return this.database !== undefined;
  }

  async checkReady(): Promise<boolean> {
    if (!this.database) return false;
    try {
      await this.database.command({ ping: 1 });
      return true;
    } catch {
      return false;
    }
  }

  async onModuleInit(): Promise<void> {
    const uri = process.env.MONGODB_URI?.trim();
    if (!uri) {
      if (process.env.NODE_ENV === 'production') {
        throw new Error('MONGODB_URI is required in production');
      }
      return;
    }

    if (!uri.startsWith('mongodb://') && !uri.startsWith('mongodb+srv://')) {
      throw new Error('MONGODB_URI must use mongodb:// or mongodb+srv://');
    }

    let parsed: URL;
    try {
      parsed = new URL(uri);
    } catch {
      throw new Error('MONGODB_URI is invalid');
    }
    const databaseName = process.env.MONGODB_DATABASE?.trim() || parsed.pathname.slice(1);
    const invalidDatabaseCharacters = ['/', '\\', '.', '"', '$', '*', '<', '>', ':', '|', '?'];
    if (
      !databaseName ||
      invalidDatabaseCharacters.some((character) => databaseName.includes(character)) ||
      databaseName.includes(String.fromCharCode(0))
    ) {
      throw new Error('MONGODB_DATABASE or a safe database name in MONGODB_URI is required');
    }

    let client: MongoClient | undefined;
    try {
      client = new MongoClient(uri, {
        appName: 'ulms-api',
        retryWrites: true,
        serverSelectionTimeoutMS: 5000,
      });
      await client.connect();
      this.client = client;
      this.database = client.db(databaseName);
    } catch (error) {
      if (client) await client.close().catch(() => undefined);
      throw new Error('ULMS could not connect to MongoDB; verify database availability and configuration', {
        cause: error,
      });
    }
  }

  private requireDatabase(): Db {
    if (!this.database) {
      throw new ServiceUnavailableException('Database is not configured or ready');
    }
    return this.database;
  }

  async findTenantMembershipCandidates(actorId: string, requestedTenantId: string): Promise<TenantMembershipRecord[]> {
    const actor = typeof actorId === 'string' ? actorId.trim() : '';
    const tenant = typeof requestedTenantId === 'string' ? requestedTenantId.trim() : '';
    if (!actor || !tenant || actor.length > 256 || tenant.length > 128) return [];
    const collection: Collection<TenantMembershipRecord> = this.requireDatabase().collection<TenantMembershipRecord>('tenant_memberships');
    return collection.find({ tenantId: tenant, actorId: actor, status: 'ACTIVE' }).limit(2).toArray();
  }

  tenantCollection<T extends TenantDocument>(
    collectionName: string,
    tenantContext: TenantRequestContext,
  ): TenantScopedCollection<T> {
    if (!/^[A-Za-z][A-Za-z0-9_-]{0,63}$/.test(collectionName)) {
      throw new Error('Invalid tenant collection name');
    }
    const verifiedTenantId = tenantContext.requireTenantId();
    const collection: Collection<T> = this.requireDatabase().collection<T>(collectionName);
    return new TenantScopedCollection(collection, verifiedTenantId);
  }

  async onModuleDestroy(): Promise<void> {
    const client = this.client;
    this.client = undefined;
    this.database = undefined;
    if (client) await client.close();
  }
}
