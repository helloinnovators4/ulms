import { BadRequestException, ConflictException, ForbiddenException, Injectable, ServiceUnavailableException } from "@nestjs/common";
import { randomUUID } from "node:crypto";
import type { Filter } from "mongodb";
import { MongoDatabaseService } from "../database/mongo-database.service";
import { TenantScopedCollection } from "../database/tenant-scoped-collection";
import { TenantRequestContext } from "../security/tenant-request-context";
import { AuthorizationService } from "../security/authorization.service";
import { AuditEventService } from "../security/audit-event.service";
import { LibraryOutboxWriter } from "./library-outbox-writer";
import { LibraryCatalogRecord, LibraryMaterialType } from "./library.types";
import { validateCreateLibraryCatalogRecord } from "./library.validation";

const MATERIAL_TYPES: readonly LibraryMaterialType[] = ["book", "journal", "thesis", "media", "digital"];

@Injectable()
export class LibraryService {
  constructor(
    private readonly mongo: MongoDatabaseService,
    private readonly tenant: TenantRequestContext,
    private readonly authorization: AuthorizationService,
    private readonly audit: AuditEventService,
    private readonly outbox: LibraryOutboxWriter,
  ) {}

  private get catalog(): TenantScopedCollection<LibraryCatalogRecord> {
    return this.mongo.tenantCollection<LibraryCatalogRecord>("library_catalog", this.tenant);
  }

  private get context(): { tenantId: string; actorId: string } {
    if (!this.tenant.isEstablished || !this.tenant.tenantId || !this.tenant.actorId) {
      throw new ForbiddenException("Verified tenant context is required");
    }
    return { tenantId: this.tenant.tenantId, actorId: this.tenant.actorId };
  }

  private async authorize(resourceId: string, permission: string): Promise<void> {
    const context = this.context;
    const decision = await this.authorization.evaluate({
      action: permission,
      subject: { actorId: this.tenant.actorId, membershipId: this.tenant.membershipId, roleIds: [...this.tenant.roleIds] },
      context: { tenantId: context.tenantId },
      resource: { tenantId: context.tenantId, type: "library_catalog", id: resourceId, attributes: {} },
    });
    if (decision.outcome === "FAILURE") {
      await this.audit.append({ action: "library.catalog.authorization.failed", resourceType: "library_catalog", resourceId, outcome: "FAILURE" });
      throw new ServiceUnavailableException("Library authorization could not be completed");
    }
    if (!decision.allowed) {
      await this.audit.append({ action: "library.catalog.authorization.denied", resourceType: "library_catalog", resourceId, outcome: "DENIED" });
      throw new ForbiddenException("The requested library action is not authorized");
    }
    await this.audit.append({ action: "library.catalog.authorization.allowed", resourceType: "library_catalog", resourceId, outcome: "SUCCESS" });
  }

  async list(input: { query?: string; materialType?: string; limit?: string } = {}) {
    const context = this.context;
    await this.authorize(context.tenantId, "library.catalog.read");
    const limit = input.limit === undefined ? 50 : Number(input.limit);
    if (!Number.isInteger(limit) || limit < 1 || limit > 100) throw new BadRequestException("Limit must be from 1 to 100.");
    const filter: Filter<LibraryCatalogRecord> = { status: "active" };
    if (input.materialType !== undefined) {
      if (!MATERIAL_TYPES.includes(input.materialType as LibraryMaterialType)) throw new BadRequestException("Unsupported material type filter.");
      filter.materialType = input.materialType as LibraryMaterialType;
    }
    if (input.query !== undefined) {
      if (typeof input.query !== "string" || input.query.trim().length < 1 || input.query.length > 120) {
        throw new BadRequestException("Search query must contain 1–120 characters.");
      }
      const escaped = input.query.trim().split("").map(character => ".^$*+?()[]{}|\\-".includes(character) ? "\\" + character : character).join("");
      filter.$or = [
        { title: { $regex: escaped, $options: "i" } },
        { accessionNumber: { $regex: escaped, $options: "i" } },
        { creators: { $regex: escaped, $options: "i" } },
        { subjects: { $regex: escaped, $options: "i" } },
      ];
    }
    const items = await this.catalog.find(filter).sort({ title: 1, _id: 1 }).limit(limit).toArray();
    await this.audit.append({ action: "library.catalog.listed", resourceType: "library_catalog", resourceId: context.tenantId, outcome: "SUCCESS" });
    return { items, limit };
  }

  async create(input: unknown): Promise<LibraryCatalogRecord> {
    const safe = validateCreateLibraryCatalogRecord(input);
    const context = this.context;
    await this.authorize(context.tenantId, "library.catalog.create");
    return this.mongo.withTenantTransaction(async session => {
      const duplicate = await this.catalog.findOne({ accessionNumber: safe.accessionNumber }, { session });
      if (duplicate) throw new ConflictException("Accession number already exists in this tenant.");
      const now = new Date();
      const record: LibraryCatalogRecord = {
        _id: randomUUID(), tenantId: context.tenantId, accessionNumber: safe.accessionNumber,
        title: safe.title, creators: [...safe.creators], materialType: safe.materialType,
        ...(safe.isbn ? { isbn: safe.isbn } : {}), subjects: [...(safe.subjects ?? [])],
        ...(safe.publicationYear === undefined ? {} : { publicationYear: safe.publicationYear }),
        status: "active", createdBy: context.actorId, updatedBy: context.actorId, createdAt: now, updatedAt: now,
      };
      try {
        await this.catalog.insertOne(record, { session });
      } catch (error) {
        if (error && typeof error === "object" && "code" in error && (error as { code?: unknown }).code === 11000) {
          throw new ConflictException("Accession number already exists in this tenant.");
        }
        throw error;
      }
      await this.outbox.append({
        eventType: "library.catalog.record.created", schemaVersion: 1,
        aggregateType: "library-catalog-record", aggregateId: record._id,
        payload: { recordId: record._id, accessionNumber: record.accessionNumber, materialType: record.materialType },
      }, session);
      return record;
    });
  }
}
