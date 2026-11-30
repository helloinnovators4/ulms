import { Body, Controller, Get, Param, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { AuthenticatedApiRequest, OidcAuthenticationGuard } from '../security/oidc-authentication.guard';
import { TenantContextGuard } from '../security/tenant-context.guard';
import { StudentRecordsService } from './student-records.service';

@Controller('academic/students')
@UseGuards(OidcAuthenticationGuard,TenantContextGuard)
export class StudentRecordsController {
 constructor(private readonly students:StudentRecordsService){}
 @Post()
 create(@Body() body:unknown,@Req() req:AuthenticatedApiRequest){return this.students.create(body,req.id);}
 @Get()
 list(@Query('cursor') cursor:unknown,@Req() req:AuthenticatedApiRequest){return this.students.list(cursor,req.id);}
 @Get(':studentResourceId')
 get(@Param('studentResourceId') id:string,@Req() req:AuthenticatedApiRequest){return this.students.get(id,req.id);}
 @Patch(':studentResourceId')
 update(@Param('studentResourceId') id:string,@Body() body:unknown,@Req() req:AuthenticatedApiRequest){return this.students.update(id,body,req.id);}
 @Post(':studentResourceId/archive')
 archive(@Param('studentResourceId') id:string,@Req() req:AuthenticatedApiRequest){return this.students.archive(id,req.id);}
}
