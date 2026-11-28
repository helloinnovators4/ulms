import { Controller, Get, Module } from '@nestjs/common';

@Controller('health')
export class HealthController {
  @Get()
  check() {
    return { status: 'ok', service: 'ulms-api' };
  }
}

@Module({ controllers: [HealthController] })
export class AppModule {}
