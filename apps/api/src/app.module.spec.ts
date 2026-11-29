import { ServiceUnavailableException } from '@nestjs/common';
import { HealthController } from './app.module';
import { MongoDatabaseService } from './database/mongo-database.service';

describe('HealthController', () => {
  it('returns a stable liveness payload without implying database readiness', () => {
    const database = { checkReady: jest.fn().mockResolvedValue(false) } as unknown as MongoDatabaseService;
    expect(new HealthController(database).check()).toEqual({
      status: 'ok',
      service: 'ulms-api',
    });
  });

  it('reports readiness only when MongoDB is connected', async () => {
    const database = { checkReady: jest.fn().mockResolvedValue(true) } as unknown as MongoDatabaseService;
    await expect(new HealthController(database).readiness()).resolves.toEqual({
      status: 'ready',
      service: 'ulms-api',
      dependencies: { mongodb: 'ready' },
    });
  });

  it('returns service unavailable when MongoDB is not connected', async () => {
    const database = { checkReady: jest.fn().mockResolvedValue(false) } as unknown as MongoDatabaseService;
    await expect(new HealthController(database).readiness()).rejects.toThrow(
      ServiceUnavailableException,
    );
  });
});
