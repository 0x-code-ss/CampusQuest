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
import { requireModerator } from './middleware/auth.js';
import { getRoleForEmail } from './lib/oauth.js';

vi.mock('./lib/prisma.js', () => ({
  prisma: {
    profile: {
      findUnique: vi.fn(),
    },
    $disconnect: vi.fn(),
  },
}));

const student = {
  id: 'student-test-id',
  email: 'student@iiita.ac.in',
  username: 'student',
  displayName: 'Test Student',
  role: 'student',
};

const moderator = {
  id: 'moderator-test-id',
  email: 'mod@iiita.ac.in',
  username: 'moderator',
  displayName: 'Test Moderator',
  role: 'moderator',
};

describe('Authentication security', () => {
  let app: FastifyInstance;

  beforeEach(async () => {
    vi.stubEnv('DEV_AUTH', 'true');
    vi.stubEnv(
      'SESSION_SECRET',
      'test-only-secret-for-authentication-testing',
    );
    vi.stubEnv('MODERATOR_EMAILS', 'mod@iiita.ac.in');

    vi.mocked(prisma.profile.findUnique, { partial: true }).mockImplementation(
      async (args) => {
        const { id, email } = args.where;

        const profile = [student, moderator].find(
          (entry) => entry.id === id || entry.email === email,
        );

        return (profile ?? null) as never;
      },
    );

    app = await buildApp({ logger: false });

    app.get(
      '/test/moderator',
      { preHandler: requireModerator },
      async () => ({ allowed: true }),
    );
  });

  afterEach(async () => {
    await app.close();
    vi.unstubAllEnvs();
    vi.clearAllMocks();
  });

  async function login(role: 'student' | 'moderator') {
    const response = await app.inject({
      method: 'POST',
      url: '/api/auth/dev-login',
      payload: { role },
    });

    expect(response.statusCode).toBe(200);

    const header = response.headers['set-cookie'];

    expect(header).toBeDefined();

    return String(header).split(';')[0] ?? '';
  }

  it('rejects unauthenticated requests', async () => {
    const response = await app.inject({
      url: '/api/auth/me',
    });

    expect(response.statusCode).toBe(401);
  });

  it('creates a secure student session', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/auth/dev-login',
      payload: { role: 'student' },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json().user.role).toBe('student');

    const cookie = String(response.headers['set-cookie']);

    expect(cookie).toContain('HttpOnly');
    expect(cookie).toContain('SameSite=Lax');
  });

  it('restores a student session', async () => {
    const cookie = await login('student');

    const response = await app.inject({
      url: '/api/auth/me',
      headers: { cookie },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json().user.role).toBe('student');
  });

  it('restores a moderator session', async () => {
    const cookie = await login('moderator');

    const response = await app.inject({
      url: '/api/auth/me',
      headers: { cookie },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json().user.role).toBe('moderator');
  });

  it('rejects tampered session cookies', async () => {
    const cookie = await login('student');

    const response = await app.inject({
      url: '/api/auth/me',
      headers: { cookie: `${cookie}tampered` },
    });

    expect(response.statusCode).toBe(401);
  });

  it('rejects unsigned profile IDs', async () => {
    const response = await app.inject({
      url: '/api/auth/me',
      headers: {
        cookie: 'campusquest_session=moderator-test-id',
      },
    });

    expect(response.statusCode).toBe(401);
  });

  it('rejects expired signed sessions', async () => {
    const value = app.signCookie(
      JSON.stringify({
        profileId: student.id,
        expiresAt: Date.now() - 1000,
      }),
    );

    const response = await app.inject({
      url: '/api/auth/me',
      headers: {
        cookie: `campusquest_session=${encodeURIComponent(value)}`,
      },
    });

    expect(response.statusCode).toBe(401);
  });

  it('blocks students from moderator routes', async () => {
    const cookie = await login('student');

    const response = await app.inject({
      url: '/test/moderator',
      headers: { cookie },
    });

    expect(response.statusCode).toBe(403);
  });

  it('allows moderators to access protected routes', async () => {
    const cookie = await login('moderator');

    const response = await app.inject({
      url: '/test/moderator',
      headers: { cookie },
    });

    expect(response.statusCode).toBe(200);
  });

  it('blocks unauthenticated moderator requests', async () => {
    const response = await app.inject({
      url: '/test/moderator',
    });

    expect(response.statusCode).toBe(401);
  });

  it('rejects invalid development roles', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/auth/dev-login',
      payload: { role: 'admin' },
    });

    expect(response.statusCode).toBe(400);
  });

  it('disables development login when DEV_AUTH is false', async () => {
    vi.stubEnv('DEV_AUTH', 'false');

    const response = await app.inject({
      method: 'POST',
      url: '/api/auth/dev-login',
      payload: { role: 'moderator' },
    });

    expect(response.statusCode).toBe(404);
  });

  it('disables development login in production', async () => {
    vi.stubEnv('NODE_ENV', 'production');

    const response = await app.inject({
      method: 'POST',
      url: '/api/auth/dev-login',
      payload: { role: 'moderator' },
    });

    expect(response.statusCode).toBe(404);
  });

  it('rejects requests from untrusted origins', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/auth/dev-login',
      headers: { origin: 'https://untrusted.example' },
      payload: { role: 'moderator' },
    });

    expect(response.statusCode).toBe(403);
    expect(response.headers['set-cookie']).toBeUndefined();
    expect(prisma.profile.findUnique).not.toHaveBeenCalled();
  });

  it('clears the session cookie on logout', async () => {
    const cookie = await login('student');

    const response = await app.inject({
      method: 'POST',
      url: '/api/auth/logout',
      headers: { cookie },
    });

    expect(response.statusCode).toBe(200);
    expect(String(response.headers['set-cookie']))
      .toContain('campusquest_session=');

    expect(String(response.headers['set-cookie']))
      .toMatch(/Max-Age=0|Expires=Thu, 01 Jan 1970/i);
  });

  it('defaults ordinary users to student', () => {
    expect(getRoleForEmail('user@example.com')).toBe('student');
  });

  it('matches moderator emails case-insensitively', () => {
    expect(getRoleForEmail('MOD@IIITA.AC.IN')).toBe('moderator');
  });

  it('rejects OAuth callbacks without state cookies', async () => {
    const response = await app.inject({
      url: '/api/auth/github/callback?code=test&state=invalid',
    });

    expect(response.statusCode).toBe(400);
  });
});
