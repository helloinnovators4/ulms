import { HealthController } from './app.module';

describe('HealthController', () => {
  it('returns a stable service health payload', () => {
    expect(new HealthController().check()).toEqual({
      status: 'ok',
      service: 'ulms-api',
    });
  });
});
