import { Body, Controller, Get, Post, Query, Req, UseGuards } from '@nestjs/common';
import { AuthenticatedApiRequest, OidcAuthenticationGuard } from '../security/oidc-authentication.guard';
import { TenantContextGuard } from '../security/tenant-context.guard';
import { AcademicCalendarService } from './academic-calendar.service';

@Controller('academic/calendars')
@UseGuards(OidcAuthenticationGuard, TenantContextGuard)
export class AcademicCalendarController {
  constructor(private readonly calendars: AcademicCalendarService) {}

  @Get()
  list(@Query('limit') limit: unknown, @Req() request: AuthenticatedApiRequest) {
    return this.calendars.list(limit, request.id);
  }

  @Post()
  create(@Body() body: unknown, @Req() request: AuthenticatedApiRequest) {
    return this.calendars.create(body, request.id);
  }
}
