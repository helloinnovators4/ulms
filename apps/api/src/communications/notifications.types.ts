import { TenantDocument } from "../database/tenant-scoped-collection";

export type NotificationCategory = "academic" | "finance" | "service" | "system";

export interface TenantNotification extends TenantDocument {
  _id: string;
  recipientActorId: string;
  senderActorId: string;
  title: string;
  body: string;
  category: NotificationCategory;
  createdAt: Date;
  readAt: Date | null;
}

export interface CreateNotificationInput {
  recipientActorId: string;
  title: string;
  body: string;
  category: NotificationCategory;
}


export interface NotificationPreferencesDocument extends TenantDocument {
  _id: string;
  actorId: string;
  mutedCategories: NotificationCategory[];
  updatedAt: Date;
}

export interface UpdateNotificationPreferencesInput {
  mutedCategories: NotificationCategory[];
}
