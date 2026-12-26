import { ServiceUnavailableException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { HealthController } from './health.controller';

describe('HealthController', () => {
  const build = (query: () => Promise<unknown>) =>
    new HealthController({ query } as unknown as DataSource);

  it('returns ok when the database answers', async () => {
    const controller = build(() => Promise.resolve([]));
    await expect(controller.check()).resolves.toEqual({ status: 'ok' });
  });

  it('returns 503 when the database fails', async () => {
    const controller = build(() => Promise.reject(new Error('down')));
    await expect(controller.check()).rejects.toThrow(ServiceUnavailableException);
  });
});
