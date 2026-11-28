import { ServiceUnavailableException } from '@nestjs/common';
import { HealthController } from './app.module';
import { MongoDatabaseService } from './database/mongo-database.service';

describe('HealthController', () => {
  it('returns a stable liveness payload without implying database readiness', () => {
    const database = { isReady: false } as MongoDatabaseService;
    expect(new HealthController(database).check()).toEqual({
      status: 'ok',
      service: 'ulms-api',
    });
  });

  it('reports readiness only when MongoDB is connected', () => {
    const database = { isReady: true } as MongoDatabaseService;
    expect(new HealthController(database).readiness()).toEqual({
      status: 'ready',
      service: 'ulms-api',
      dependencies: { mongodb: 'ready' },
    });
  });

  it('returns service unavailable when MongoDB is not connected', () => {
    const database = { isReady: false } as MongoDatabaseService;
    expect(() => new HealthController(database).readiness()).toThrow(
      ServiceUnavailableException,
    );
  });
});
