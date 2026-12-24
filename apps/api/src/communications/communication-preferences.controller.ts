import { Body, Controller, Get, Put, UseGuards } from "@nestjs/common";
import { OidcAuthenticationGuard } from "../security/oidc-authentication.guard";
import { TenantContextGuard } from "../security/tenant-context.guard";
import { CommunicationPreferencesService } from "./communication-preferences.service";

@Controller("communication-preferences")
@UseGuards(OidcAuthenticationGuard, TenantContextGuard)
export class CommunicationPreferencesController {
  constructor(private readonly preferences: CommunicationPreferencesService) {}
  @Get("me") getMine() { return this.preferences.getMine(); }
  @Put("me") updateMine(@Body() input: unknown) { return this.preferences.updateMine(input); }
}
