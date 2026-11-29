import {
  Controller,
  Get,
  Module,
  ServiceUnavailableException,
} from '@nestjs/common';
import { MongoDatabaseService } from './database/mongo-database.service';
import { TenantContextGuard } from './security/tenant-context.guard';

@Controller('health')
export class HealthController {
  constructor(private readonly database: MongoDatabaseService) {}

  @Get()
  check() {
    return { status: 'ok', service: 'ulms-api' };
  }

  @Get('ready')
  async readiness() {
    if (!(await this.database.checkReady())) {
      throw new ServiceUnavailableException('ULMS database is not ready');
    }
    return { status: 'ready', service: 'ulms-api', dependencies: { mongodb: 'ready' } };
  }
}

@Module({
  controllers: [HealthController],
  providers: [MongoDatabaseService, TenantContextGuard],
  exports: [MongoDatabaseService, TenantContextGuard],
})
export class AppModule {}
