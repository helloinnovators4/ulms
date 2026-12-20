import { BadRequestException, ForbiddenException, Injectable, NotFoundException, ServiceUnavailableException } from "@nestjs/common";
import { Buffer } from "node:buffer";
import { randomUUID } from "node:crypto";
import { TenantScopedCollection, TenantDocument } from "../database/tenant-scoped-collection";
import { MongoDatabaseService } from "../database/mongo-database.service";
import { AuthorizationService } from "../security/authorization.service";
import { AuditEventService } from "../security/audit-event.service";
import { TenantRequestContext } from "../security/tenant-request-context";
import { NotificationsOutboxWriter } from "./notifications-outbox-writer";
import { CreateNotificationInput, NotificationCategory, NotificationPreferencesDocument, TenantNotification } from "./notifications.types";

interface ActiveMembership extends TenantDocument {
  actorId: string;
  membershipId: string;
  status: "ACTIVE" | "SUSPENDED" | "REVOKED";
  roleIds: string[];
}
type NotificationCursor = { createdAt: Date; notificationId: string };
const CATEGORIES = new Set<NotificationCategory>(["academic", "finance", "service", "system"]);
const PREFERENCE_CATEGORIES = new Set<NotificationCategory>(["academic", "finance", "service"]);
const isValidActorId = (value: unknown): value is string => typeof value === "string" && value === value.trim() && value.length > 0 && value.length <= 256 && !Array.from(value).some(character => { const code = character.charCodeAt(0); return code <= 0x1f || code === 0x7f; });
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function boundedLimit(value: unknown): number {
  if (value === undefined) return 25;
  if (typeof value !== "string" || !/^(0|[1-9]\d{0,2})$/.test(value)) throw new BadRequestException("Notification page size is invalid.");
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || parsed < 1 || parsed > 50) throw new BadRequestException("Notification page size must be between 1 and 50.");
  return parsed;
}
function decodeCursor(value: unknown): NotificationCursor | undefined {
  if (value === undefined) return undefined;
  if (typeof value !== "string" || value.length > 512 || !/^[A-Za-z0-9_-]+$/.test(value)) throw new BadRequestException("Notification cursor is invalid.");
  try {
    const bytes = Buffer.from(value, "base64url");
    if (bytes.toString("base64url") !== value) throw new Error("non-canonical cursor");
    const decoded: unknown = JSON.parse(bytes.toString("utf8"));
    if (!decoded || typeof decoded !== "object" || Array.isArray(decoded)) throw new Error("invalid cursor");
    const record = decoded as Record<string, unknown>;
    const keys = Object.keys(record).sort();
    if (keys.length !== 2 || keys[0] !== "createdAt" || keys[1] !== "notificationId" ||
      typeof record.createdAt !== "string" || typeof record.notificationId !== "string" || !UUID.test(record.notificationId)) throw new Error("invalid cursor");
    const createdAt = new Date(record.createdAt);
    if (!Number.isFinite(createdAt.getTime()) || createdAt.toISOString() !== record.createdAt) throw new Error("invalid cursor");
    return { createdAt, notificationId: record.notificationId };
  } catch { throw new BadRequestException("Notification cursor is invalid."); }
}
function encodeCursor(item: TenantNotification): string {
  return Buffer.from(JSON.stringify({ createdAt: item.createdAt.toISOString(), notificationId: item._id }), "utf8").toString("base64url");
}

@Injectable()
export class NotificationsService {
  constructor(
    private readonly mongo: MongoDatabaseService,
    private readonly tenant: TenantRequestContext,
    private readonly authorization: AuthorizationService,
    private readonly audit: AuditEventService,
    private readonly outbox: NotificationsOutboxWriter,
  ) {}

  private get notifications(): TenantScopedCollection<TenantNotification> {
    return this.mongo.tenantCollection<TenantNotification>("tenant_notifications", this.tenant);
  }
  private get preferences(): TenantScopedCollection<NotificationPreferencesDocument> {
    return this.mongo.tenantCollection<NotificationPreferencesDocument>("tenant_notification_preferences", this.tenant);
  }
  private get context() {
    if (!this.tenant.isEstablished) throw new ForbiddenException("Verified tenant context is required");
    return { tenantId: this.tenant.tenantId, actorId: this.tenant.actorId };
  }
  private async authorize(resourceId: string, permission: string): Promise<void> {
    const { tenantId } = this.context;
    const decision = await this.authorization.evaluate({
      action: permission,
      subject: { actorId: this.tenant.actorId, membershipId: this.tenant.membershipId, roleIds: [...this.tenant.roleIds] },
      context: { tenantId },
      resource: { tenantId, type: "tenant_notification", id: resourceId, attributes: {} },
    });
    if (decision.outcome === "FAILURE") {
      await this.audit.append({ action: "communications.notification.authorization.failed", resourceType: "tenant_notification", resourceId, outcome: "FAILURE" });
      throw new ServiceUnavailableException("Notification authorization could not be completed");
    }
    if (!decision.allowed) {
      await this.audit.append({ action: "communications.notification.authorization.denied", resourceType: "tenant_notification", resourceId, outcome: "DENIED" });
      throw new ForbiddenException("The requested notification action is not authorized");
    }
    await this.audit.append({ action: "communications.notification.authorization.allowed", resourceType: "tenant_notification", resourceId, outcome: "SUCCESS" });
  }

  async listMine(limitInput?: unknown, cursorInput?: unknown) {
    const { actorId } = this.context;
    await this.authorize(actorId, "communications.notification.read");
    const limit = boundedLimit(limitInput);
    const cursor = decodeCursor(cursorInput);
    const preferences = await this.preferences.findOne({ actorId });
    const mutedCategories = preferences?.mutedCategories ?? [];
    const filter = {
      recipientActorId: actorId,
      ...(mutedCategories.length ? { category: { $nin: mutedCategories } } : {}),
      ...(cursor ? { $or: [
        { createdAt: { $lt: cursor.createdAt } },
        { createdAt: cursor.createdAt, _id: { $lt: cursor.notificationId } },
      ] } : {}),
    };
    const rows = await this.notifications.find(filter).sort({ createdAt: -1, _id: -1 }).limit(limit + 1).toArray();
    const hasMore = rows.length > limit;
    const page = rows.slice(0, limit);
    const unreadCount = await this.notifications.countDocuments({ recipientActorId: actorId, readAt: null, ...(mutedCategories.length ? { category: { $nin: mutedCategories } } : {}) });
    await this.audit.append({ action: "communications.notification.inbox.read", resourceType: "tenant_notification_inbox", resourceId: actorId, outcome: "SUCCESS" });
    return {
      items: page.map(item => ({ notificationId: item._id, title: item.title, body: item.body, category: item.category,
        createdAt: item.createdAt.toISOString(), readAt: item.readAt?.toISOString() ?? null })),
      unreadCount, limit,
      nextCursor: hasMore && page.length > 0 ? encodeCursor(page[page.length - 1]) : null,
    };
  }

  async create(input: CreateNotificationInput) {
    const { tenantId, actorId } = this.context;
    if (!input || typeof input !== "object" || Array.isArray(input) ||
      !isValidActorId(input.recipientActorId) ||
      typeof input.title !== "string" || input.title.trim().length < 1 || input.title.length > 160 ||
      typeof input.body !== "string" || input.body.trim().length < 1 || input.body.length > 4000 ||
      !CATEGORIES.has(input.category)) throw new BadRequestException("Notification recipient, title, body or category is invalid.");
    if (input.recipientActorId === actorId) throw new BadRequestException("A notification cannot be sent to the current account.");
    await this.authorize(input.recipientActorId, "communications.notification.send");

    return this.mongo.withTenantTransaction(async session => {
      const memberships = this.mongo.tenantCollection<ActiveMembership>("tenant_memberships", this.tenant);
      const recipients = await memberships.find({ actorId: input.recipientActorId, status: "ACTIVE" }, { session }).limit(2).toArray();
      if (recipients.length !== 1 || recipients[0].tenantId !== tenantId) {
        throw new NotFoundException("A single active recipient membership was not found in this institution.");
      }
      const now = new Date();
      const item: TenantNotification = {
        _id: randomUUID(), tenantId, recipientActorId: input.recipientActorId, senderActorId: actorId,
        title: input.title.trim(), body: input.body.trim(), category: input.category, createdAt: now, readAt: null,
      };
      await this.notifications.insertOne(item, { session });
      await this.outbox.append({ eventType: "communications.notification.created", aggregateId: item._id,
        payload: { recipientActorId: item.recipientActorId, category: item.category } }, session);
      return { notificationId: item._id, createdAt: now.toISOString(), deliveryState: "in-app-persisted" as const };
    });
  }

  async getMyPreferences() {
    const { actorId } = this.context;
    // Self-service only: actor ID comes from the verified tenant request context.
    const stored = await this.preferences.findOne({ actorId });
    const mutedCategories = stored?.mutedCategories ?? [];
    await this.audit.append({
      action: "communications.notification.preferences.read",
      resourceType: "tenant_notification_preferences",
      resourceId: actorId,
      outcome: "SUCCESS",
    });
    return { mutedCategories, availableCategories: [...PREFERENCE_CATEGORIES].sort(), updatedAt: stored?.updatedAt.toISOString() ?? null };
  }

  async updateMyPreferences(input: { mutedCategories: string[] }) {
    const { tenantId, actorId } = this.context;
    if (!input || typeof input !== "object" || Array.isArray(input) ||
      Object.keys(input).length !== 1 || !Array.isArray(input.mutedCategories) ||
      input.mutedCategories.length > PREFERENCE_CATEGORIES.size ||
      input.mutedCategories.some(category => typeof category !== "string" || !PREFERENCE_CATEGORIES.has(category as NotificationCategory)) ||
      new Set(input.mutedCategories).size !== input.mutedCategories.length) {
      throw new BadRequestException("Notification preferences must contain a unique list of supported categories.");
    }
    // Self-service only: actor ID and tenant partition come from the verified request context.
    const mutedCategories = [...input.mutedCategories].sort() as NotificationCategory[];
    const now = new Date();
    return this.mongo.withTenantTransaction(async session => {
      const existing = await this.preferences.findOne({ actorId }, { session });
      if (existing) {
        await this.preferences.updateOne(
          { actorId },
          { $set: { mutedCategories, updatedAt: now } },
          { session },
        );
      } else {
        await this.preferences.insertOne(
          { _id: randomUUID(), tenantId, actorId, mutedCategories, updatedAt: now },
          { session },
        );
      }
      await this.audit.append({
        action: "communications.notification.preferences.updated",
        resourceType: "tenant_notification_preferences",
        resourceId: actorId,
        outcome: "SUCCESS",
      }, session);
      return { mutedCategories, availableCategories: [...PREFERENCE_CATEGORIES].sort(), updatedAt: now.toISOString() };
    });
  }

  async markRead(notificationId: string) {
    const { actorId } = this.context;
    if (typeof notificationId !== "string" || !UUID.test(notificationId)) throw new BadRequestException("A valid notification identifier is required.");
    await this.authorize(notificationId, "communications.notification.read");
    const now = new Date();
    return this.mongo.withTenantTransaction(async session => {
      const changed = await this.notifications.updateOne({ _id: notificationId, recipientActorId: actorId, readAt: null },
        { $set: { readAt: now } }, { session });
      if (changed.modifiedCount === 1) {
        await this.audit.append({ action: "communications.notification.marked_read", resourceType: "tenant_notification", resourceId: notificationId, outcome: "SUCCESS" }, session);
        return { notificationId, readAt: now.toISOString(), alreadyRead: false };
      }
      const existing = await this.notifications.findOne({ _id: notificationId, recipientActorId: actorId }, { session });
      if (!existing) throw new NotFoundException("Notification was not found for this account.");
      await this.audit.append({ action: "communications.notification.mark_read.idempotent", resourceType: "tenant_notification", resourceId: notificationId, outcome: "SUCCESS" }, session);
      return { notificationId, readAt: existing.readAt?.toISOString() ?? now.toISOString(), alreadyRead: true };
    });
  }
}
