import { oauthRoutes } from './routes/oauth.js';
import { authRoutes } from './routes/auth.js';
import cookie from '@fastify/cookie';
import { APP_NAME } from '@campusquest/shared';
import cors from '@fastify/cors';
import Fastify, { type FastifyInstance } from 'fastify';
import { prisma } from './lib/prisma.js';

export interface BuildAppOptions {
  logger?: boolean;
  corsOrigin?: string;
}

export async function buildApp(options: BuildAppOptions = {}): Promise<FastifyInstance> {
  const app = Fastify({
    disableRequestLogging: true,
    logger: options.logger ?? process.env.NODE_ENV !== 'test',
  });

  const sessionSecret = process.env.SESSION_SECRET;

  if (!sessionSecret || sessionSecret.length < 32) {
    if (process.env.NODE_ENV !== 'test') {
      throw new Error('SESSION_SECRET must contain at least 32 characters');
    }
  }

  await app.register(cookie, {
    secret: sessionSecret || 'campusquest-test-only-session-secret',
    hook: 'onRequest',
  });

  app.decorateRequest('user', null);

  const rawOrigins = options.corsOrigin ?? process.env.CORS_ORIGIN ?? 'http://localhost:5173';
  const origins = rawOrigins
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  await app.register(cors, {
    origin: origins,
    credentials: true,
  });

  await app.register(authRoutes, {
    prefix: '/api/auth',
  });

  await app.register(oauthRoutes, {
    prefix: '/api/auth',
  });

  app.get('/health', async () => ({
    status: 'ok',
    service: 'campusquest-api',
    app: APP_NAME,
    timestamp: new Date().toISOString(),
  }));

  app.get('/health/db', async (_request, reply) => {
    try {
      await prisma.$queryRaw`SELECT 1`;
      return {
        status: 'ok',
        database: 'connected',
      };
    } catch (error) {
      app.log.error(error, 'Database readiness check failed');
      return reply.status(503).send({
        status: 'error',
        database: 'disconnected',
      });
    }
  });

  app.addHook('onClose', async () => {
    await prisma.$disconnect();
  });

  return app;
}
