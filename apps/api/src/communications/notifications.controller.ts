import { Body, Controller, Get, Patch, Post, Param, Query, UseGuards } from "@nestjs/common";
import { OidcAuthenticationGuard } from "../security/oidc-authentication.guard";
import { TenantContextGuard } from "../security/tenant-context.guard";
import { NotificationsService } from "./notifications.service";
import { CreateNotificationInput } from "./notifications.types";

@Controller("notifications")
@UseGuards(OidcAuthenticationGuard, TenantContextGuard)
export class NotificationsController {
  constructor(private readonly notifications: NotificationsService) {}

  @Get("me")
  listMine(@Query("limit") limit?: string, @Query("cursor") cursor?: string) {
    return this.notifications.listMine(limit, cursor);
  }

  @Get("me/preferences")
  getMyPreferences() {
    return this.notifications.getMyPreferences();
  }

  @Patch("me/preferences")
  updateMyPreferences(@Body() input: { mutedCategories: string[] }) {
    return this.notifications.updateMyPreferences(input);
  }

  @Post()
  create(@Body() input: CreateNotificationInput) {
    return this.notifications.create(input);
  }

  @Patch("me/:notificationId/read")
  markRead(@Param("notificationId") notificationId: string) {
    return this.notifications.markRead(notificationId);
  }
}
