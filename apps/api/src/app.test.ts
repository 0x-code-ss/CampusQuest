import { afterAll, describe, expect, it } from 'vitest';
import { buildApp } from './app.js';

describe('GET /health', async () => {
  const app = await buildApp({ logger: false });

  afterAll(async () => {
    await app.close();
  });

  it('returns ok status and service metadata', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/health',
    });

    expect(response.statusCode).toBe(200);
    const body = response.json();
    expect(body).toMatchObject({
      status: 'ok',
      service: 'campusquest-api',
      app: 'CampusQuest: Jhalwa Edition',
    });
    expect(typeof body.timestamp).toBe('string');
  });
});
