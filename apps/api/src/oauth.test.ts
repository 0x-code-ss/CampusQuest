import type { FastifyInstance } from 'fastify';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { buildApp } from './app.js';
import { prisma } from './lib/prisma.js';

vi.mock('./lib/prisma.js', () => ({
  prisma: {
    profile: {
      findUnique: vi.fn(),
      upsert: vi.fn(),
    },
    $disconnect: vi.fn(),
  },
}));

describe('OAuth authentication', () => {
  let app: FastifyInstance;
  const fetchMock = vi.fn();

  beforeEach(async () => {
    vi.stubEnv(
      'SESSION_SECRET',
      'test-only-secret-for-oauth-authentication',
    );

    vi.stubEnv('GITHUB_CLIENT_ID', 'test-github-client');
    vi.stubEnv('GITHUB_CLIENT_SECRET', 'test-github-secret');
    vi.stubEnv(
      'GITHUB_CALLBACK_URL',
      'http://localhost:3001/api/auth/github/callback',
    );

    vi.stubEnv('GOOGLE_CLIENT_ID', 'test-google-client');
    vi.stubEnv('GOOGLE_CLIENT_SECRET', 'test-google-secret');
    vi.stubEnv(
      'GOOGLE_CALLBACK_URL',
      'http://localhost:3001/api/auth/google/callback',
    );

    vi.stubEnv('MODERATOR_EMAILS', 'mod@iiita.ac.in');
    vi.stubEnv('CORS_ORIGIN', 'http://localhost:5173');

    vi.stubGlobal('fetch', fetchMock);

    vi.mocked(prisma.profile.findUnique).mockResolvedValue(null);

    vi.mocked(prisma.profile.upsert).mockResolvedValue({
      id: 'oauth-test-user',
    } as never);

    app = await buildApp({ logger: false });
  });

  afterEach(async () => {
    await app.close();
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.resetAllMocks();
  });

  async function start(provider: 'github' | 'google') {
    const response = await app.inject({
      url: `/api/auth/${provider}`,
    });

    expect(response.statusCode).toBe(302);

    const location = new URL(
      String(response.headers.location),
    );

    expect(location.searchParams.get('state')).toBeTruthy();
    expect(location.searchParams.get('code_challenge'))
      .toBeTruthy();
    expect(location.searchParams.get('code_challenge_method'))
      .toBe('S256');

    return {
      state: location.searchParams.get('state'),
      cookie: String(response.headers['set-cookie'])
        .split(';')[0] ?? '',
    };
  }

  function mockResponse(data: unknown) {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify(data), {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
        },
      }),
    );
  }

  it('handles missing provider credentials gracefully', async () => {
    vi.stubEnv('GITHUB_CLIENT_ID', '');

    const response = await app.inject({
      url: '/api/auth/github',
    });

    expect(response.statusCode).toBe(503);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('rejects incorrect OAuth state', async () => {
    const { cookie } = await start('github');

    const response = await app.inject({
      url: '/api/auth/github/callback?code=test&state=wrong',
      headers: { cookie },
    });

    expect(response.statusCode).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('rejects mismatched OAuth providers', async () => {
    const { cookie, state } = await start('github');

    const response = await app.inject({
      url: `/api/auth/google/callback?code=test&state=${state}`,
      headers: { cookie },
    });

    expect(response.statusCode).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('creates a student session using GitHub OAuth', async () => {
    const { cookie, state } = await start('github');

    mockResponse({ access_token: 'test-token' });

    mockResponse({
      id: 12345,
      login: 'test-student',
      name: 'Test Student',
      avatar_url: null,
    });

    mockResponse([
      {
        email: 'student@example.com',
        primary: true,
        verified: true,
      },
    ]);

    const response = await app.inject({
      url: `/api/auth/github/callback?code=test&state=${state}`,
      headers: { cookie },
    });

    expect(response.statusCode).toBe(302);

    expect(String(response.headers['set-cookie']))
      .toContain('campusquest_session=');

    expect(prisma.profile.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        create: expect.objectContaining({
          provider: 'github',
          providerId: '12345',
          role: 'student',
        }),
      }),
    );
  });

  it('creates a moderator session using verified Google OAuth', async () => {
    const { cookie, state } = await start('google');

    mockResponse({ access_token: 'test-token' });

    mockResponse({
      sub: 'google-test-id',
      email: 'MOD@IIITA.AC.IN',
      email_verified: true,
      name: 'Test Moderator',
      hd: 'iiita.ac.in',
    });

    const response = await app.inject({
      url: `/api/auth/google/callback?code=test&state=${state}`,
      headers: { cookie },
    });

    expect(response.statusCode).toBe(302);

    expect(String(response.headers['set-cookie']))
      .toContain('campusquest_session=');

    expect(prisma.profile.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        create: expect.objectContaining({
          provider: 'google',
          email: 'mod@iiita.ac.in',
          role: 'moderator',
        }),
      }),
    );
  });

  it('rejects unverified Google emails', async () => {
    const { cookie, state } = await start('google');

    mockResponse({ access_token: 'test-token' });

    mockResponse({
      sub: 'google-test-id',
      email: 'mod@iiita.ac.in',
      email_verified: false,
    });

    const response = await app.inject({
      url: `/api/auth/google/callback?code=test&state=${state}`,
      headers: { cookie },
    });

    expect(response.statusCode).toBe(400);
    expect(prisma.profile.upsert).not.toHaveBeenCalled();
  });

  it('rejects unverified GitHub emails', async () => {
    const { cookie, state } = await start('github');

    mockResponse({ access_token: 'test-token' });

    mockResponse({
      id: 12345,
      login: 'test-user',
      name: 'Test User',
    });

    mockResponse([
      {
        email: 'mod@iiita.ac.in',
        primary: true,
        verified: false,
      },
    ]);

    const response = await app.inject({
      url: `/api/auth/github/callback?code=test&state=${state}`,
      headers: { cookie },
    });

    expect(response.statusCode).toBe(400);
    expect(prisma.profile.upsert).not.toHaveBeenCalled();
  });
});
