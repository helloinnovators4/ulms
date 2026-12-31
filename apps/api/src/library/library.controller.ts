import { Body, Controller, Get, Post, Query, UseGuards } from "@nestjs/common";
import { OidcAuthenticationGuard } from "../security/oidc-authentication.guard";
import { TenantContextGuard } from "../security/tenant-context.guard";
import { LibraryService } from "./library.service";

@Controller("library/catalog")
@UseGuards(OidcAuthenticationGuard, TenantContextGuard)
export class LibraryController {
  constructor(private readonly library: LibraryService) {}

  @Get()
  list(@Query("query") query?: string, @Query("materialType") materialType?: string, @Query("limit") limit?: string) {
    return this.library.list({ query, materialType, limit });
  }

  @Post()
  create(@Body() input: unknown) {
    return this.library.create(input);
  }
}
