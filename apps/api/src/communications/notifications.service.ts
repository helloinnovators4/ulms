import { BadRequestException, ForbiddenException, Injectable, NotFoundException, ServiceUnavailableException } from "@nestjs/common";
import { Buffer } from "node:buffer";
import { randomUUID } from "node:crypto";
import { types as utilTypes } from "node:util";
import { TenantScopedCollection, TenantDocument } from "../database/tenant-scoped-collection";
import { MongoDatabaseService } from "../database/mongo-database.service";
import { AuthorizationService } from "../security/authorization.service";
import { AuditEventService } from "../security/audit-event.service";
import { TenantRequestContext } from "../security/tenant-request-context";
import { NotificationsOutboxWriter } from "./notifications-outbox-writer";
import { CreateNotificationInput, NotificationCategory, TenantNotification } from "./notifications.types";

interface TenantCommunicationPreference extends TenantDocument {
  actorId: string;
  inApp: { academic: boolean; finance: boolean; service: boolean; system: true };
}
interface ActiveMembership extends TenantDocument {
  actorId: string;
  membershipId: string;
  status: "ACTIVE" | "SUSPENDED" | "REVOKED";
  roleIds: string[];
  validFrom?: Date;
  validUntil?: Date;
}
type NotificationCursor = { createdAt: Date; notificationId: string };
const CATEGORIES = new Set<NotificationCategory>(["academic", "finance", "service", "system"]);
const isValidActorId = (value: unknown): value is string => typeof value === "string" && value === value.trim() && value.length > 0 && value.length <= 256 && !Array.from(value).some(character => { const code = character.charCodeAt(0); return code <= 0x1f || code === 0x7f; });
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;


function strictRecord(value: unknown, allowed: readonly string[], field: string): Record<string, unknown> {
  if (!value || typeof value !== "object" || utilTypes.isProxy(value) || Array.isArray(value)) throw new BadRequestException(field + " must be a plain object.");
  try {
    const prototype = Object.getPrototypeOf(value);
    if (prototype !== Object.prototype && prototype !== null) throw new BadRequestException(field + " must be a plain object.");
    const keys = Reflect.ownKeys(value);
    const snapshot: Record<string, unknown> = Object.create(null) as Record<string, unknown>;
    for (const key of keys) {
      if (typeof key !== "string" || !allowed.includes(key)) throw new BadRequestException(field + " contains unsupported fields.");
      const descriptor = Object.getOwnPropertyDescriptor(value, key);
      if (!descriptor || !("value" in descriptor) || descriptor.enumerable !== true) {
        throw new BadRequestException(field + " cannot contain accessor or non-enumerable properties.");
      }
      snapshot[key] = descriptor.value;
    }
    return snapshot;
  } catch (error) {
    if (error instanceof BadRequestException) throw error;
    throw new BadRequestException(field + " must be a safely readable plain object.");
  }
}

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
    const filter = {
      recipientActorId: actorId,
      ...(cursor ? { $or: [
        { createdAt: { $lt: cursor.createdAt } },
        { createdAt: cursor.createdAt, _id: { $lt: cursor.notificationId } },
      ] } : {}),
    };
    const rows = await this.notifications.find(filter).sort({ createdAt: -1, _id: -1 }).limit(limit + 1).toArray();
    const hasMore = rows.length > limit;
    const page = rows.slice(0, limit);
    const unreadCount = await this.notifications.countDocuments({ recipientActorId: actorId, readAt: null });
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
    const command = strictRecord(input, ["recipientActorId", "title", "body", "category"], "Notification command");
    const recipientActorId = command.recipientActorId;
    const title = command.title;
    const body = command.body;
    if (!isValidActorId(recipientActorId) ||
      typeof title !== "string" || title.trim().length < 1 || title.length > 160 ||
      typeof body !== "string" || body.trim().length < 1 || body.length > 4000 ||
      typeof command.category !== "string" || !CATEGORIES.has(command.category as NotificationCategory)) {
      throw new BadRequestException("Notification recipient, title, body or category is invalid.");
    }
    const category = command.category as NotificationCategory;
    if (recipientActorId === actorId) throw new BadRequestException("A notification cannot be sent to the current account.");
    await this.authorize(recipientActorId, "communications.notification.send");

    return this.mongo.withTenantTransaction(async session => {
      const membershipCheckedAt = new Date();
      const memberships = this.mongo.tenantCollection<ActiveMembership>("tenant_memberships", this.tenant);
      const recipients = await memberships.find({
        actorId: recipientActorId,
        status: "ACTIVE",
        $and: [
          { $or: [{ validFrom: { $exists: false } }, { validFrom: { $lte: membershipCheckedAt } }] },
          { $or: [{ validUntil: { $exists: false } }, { validUntil: { $gt: membershipCheckedAt } }] }
        ]
      }, { session }).limit(2).toArray();
      const recipient = recipients[0];
      const invalidEffectiveWindow = recipient && (
        (recipient.validFrom !== undefined &&
          (!(recipient.validFrom instanceof Date) || !Number.isFinite(recipient.validFrom.getTime()) ||
            recipient.validFrom.getTime() > membershipCheckedAt.getTime())) ||
        (recipient.validUntil !== undefined &&
          (!(recipient.validUntil instanceof Date) || !Number.isFinite(recipient.validUntil.getTime()) ||
            recipient.validUntil.getTime() <= membershipCheckedAt.getTime()))
      );
      if (recipients.length !== 1 || !recipient || recipient.tenantId !== tenantId || invalidEffectiveWindow) {
        throw new NotFoundException("A single currently effective active recipient membership was not found in this institution.");
      }
      const preference = await this.mongo.tenantCollection<TenantCommunicationPreference>(
        "tenant_communication_preferences", this.tenant,
      ).findOne({ actorId: recipientActorId }, { session });
      if (category !== "system" && preference?.inApp?.[category] === false) {
        const suppressionId = randomUUID();
        await this.outbox.append({
          eventType: "communications.notification.suppressed",
          aggregateId: suppressionId,
          payload: { recipientActorId: recipientActorId, category: category, reason: "recipient-opted-out" },
        }, session);
        return { notificationId: null, deliveryState: "suppressed-by-recipient-preference" as const };
      }
      const now = new Date();
      const item: TenantNotification = {
        _id: randomUUID(), tenantId, recipientActorId: recipientActorId, senderActorId: actorId,
        title: title.trim(), body: body.trim(), category: category, createdAt: now, readAt: null,
      };
      await this.notifications.insertOne(item, { session });
      await this.outbox.append({ eventType: "communications.notification.created", aggregateId: item._id,
        payload: { recipientActorId: item.recipientActorId, category: item.category } }, session);
      return { notificationId: item._id, createdAt: now.toISOString(), deliveryState: "in-app-persisted" as const };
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
