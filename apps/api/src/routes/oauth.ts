import { timingSafeEqual } from 'node:crypto';
import type { FastifyInstance } from 'fastify';
import { z } from 'zod';

import {
  createOAuthState,
  getOAuthConfig,
  getAuthorizationUrl,
  exchangeOAuthCode,
  fetchOAuthIdentity,
  saveOAuthProfile,
} from '../lib/oauth.js';

import { setSession } from '../middleware/auth.js';

const STATE_COOKIE = 'campusquest_oauth';
const STATE_MAX_AGE = 600;

const providerSchema = z.enum(['github', 'google']);

const stateSchema = z.object({
  provider: providerSchema,
  state: z.string().min(1),
  verifier: z.string().min(1),
  expiresAt: z.number().finite(),
});

const callbackSchema = z.object({
  code: z.string().min(1),
  state: z.string().min(1),
});

function matchesState(expected: string, actual: string): boolean {
  const a = Buffer.from(expected);
  const b = Buffer.from(actual);

  return a.length === b.length && timingSafeEqual(a, b);
}

function frontendUrl(): string {
  return (
    process.env.CORS_ORIGIN ?? 'http://localhost:5173'
  ).split(',')[0]?.trim() || 'http://localhost:5173';
}

export async function oauthRoutes(
  app: FastifyInstance,
): Promise<void> {
  app.addHook('onRequest', async (_request, reply) => {
    reply.header('Cache-Control', 'no-store');
    reply.header('Referrer-Policy', 'no-referrer');
  });

  app.get('/providers', async () => ({
    github: Boolean(getOAuthConfig('github')),
    google: Boolean(getOAuthConfig('google')),
  }));

  app.get('/:provider', async (request, reply) => {
    const params = z.object({
      provider: providerSchema,
    }).safeParse(request.params);

    if (!params.success) {
      return reply.code(404).send({
        error: 'Unknown OAuth provider',
      });
    }

    const { provider } = params.data;

    if (!getOAuthConfig(provider)) {
      return reply.code(503).send({
        error: 'OAuth provider is not configured',
      });
    }

    const { state, verifier, challenge } = createOAuthState();

    reply.setCookie(
      STATE_COOKIE,
      JSON.stringify({
        provider,
        state,
        verifier,
        expiresAt: Date.now() + STATE_MAX_AGE * 1000,
      }),
      {
        path: '/api/auth',
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
        signed: true,
        maxAge: STATE_MAX_AGE,
      },
    );

    return reply.redirect(
      getAuthorizationUrl(provider, state, challenge),
    );
  });

  app.get('/:provider/callback', async (request, reply) => {
    const params = z.object({
      provider: providerSchema,
    }).safeParse(request.params);

    const query = callbackSchema.safeParse(request.query);
    const cookie = request.cookies[STATE_COOKIE];

    reply.clearCookie(STATE_COOKIE, {
      path: '/api/auth',
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
    });

    if (!params.success || !query.success || !cookie) {
      return reply.code(400).send({
        error: 'Invalid OAuth callback',
      });
    }

    const signed = request.unsignCookie(cookie);

    if (!signed.valid || !signed.value) {
      return reply.code(400).send({
        error: 'Invalid OAuth state cookie',
      });
    }

    try {
      const transaction = stateSchema.parse(
        JSON.parse(signed.value),
      );

      const { provider } = params.data;
      const { code, state } = query.data;

      if (
        transaction.provider !== provider ||
        transaction.expiresAt <= Date.now() ||
        !matchesState(transaction.state, state)
      ) {
        return reply.code(400).send({
          error: 'Invalid or expired OAuth state',
        });
      }

      const token = await exchangeOAuthCode(
        provider,
        code,
        transaction.verifier,
      );

      const identity = await fetchOAuthIdentity(
        provider,
        token,
      );

      const profile = await saveOAuthProfile(identity);

      setSession(reply, profile.id);

      return reply.redirect(
        new URL('/explore', frontendUrl()).toString(),
      );
    } catch (error) {
      request.log.error(error, 'OAuth callback failed');
      return reply.code(400).send({
        error: 'OAuth authentication failed',
      });
    }
  });
}
