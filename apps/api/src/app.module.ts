import { Controller, Get, Module } from '@nestjs/common';
import { TenantContextGuard } from './security/tenant-context.guard';

@Controller('health')
export class HealthController {
  @Get()
  check() {
    return { status: 'ok', service: 'ulms-api' };
  }
}

@Module({
  controllers: [HealthController],
  providers: [TenantContextGuard],
  exports: [TenantContextGuard],
})
export class AppModule {}
