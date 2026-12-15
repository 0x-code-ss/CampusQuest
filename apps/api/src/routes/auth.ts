import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import {
  clearSession,
  requireAuth,
  setSession,
} from '../middleware/auth.js';

const devLoginSchema = z.object({
  role: z.enum(['student', 'moderator']),
});

export function isDevAuthEnabled(): boolean {
  return (
    process.env.DEV_AUTH === 'true' &&
    process.env.NODE_ENV !== 'production'
  );
}

export async function authRoutes(app: FastifyInstance): Promise<void> {
  app.addHook('onRequest', async (request, reply) => {
    reply.header('Cache-Control', 'no-store');

    if (request.method === 'POST' && request.headers.origin) {
      const allowedOrigins = (
        process.env.CORS_ORIGIN ?? 'http://localhost:5173'
      )
        .split(',')
        .map((origin) => origin.trim());

      if (!allowedOrigins.includes(request.headers.origin)) {
        return reply.code(403).send({ error: 'Origin not allowed' });
      }
    }
  });

  app.get('/config', async () => ({
    devAuth: isDevAuthEnabled(),
  }));

  app.post('/dev-login', async (request, reply) => {
    if (!isDevAuthEnabled()) {
      return reply.code(404).send({
        error: 'Development authentication is disabled',
      });
    }

    const parsed = devLoginSchema.safeParse(request.body);

    if (!parsed.success) {
      return reply.code(400).send({
        error: 'Role must be student or moderator',
      });
    }

    const email =
      parsed.data.role === 'moderator'
        ? 'mod@iiita.ac.in'
        : 'student@iiita.ac.in';

    const profile = await prisma.profile.findUnique({
      where: { email },
    });

    if (!profile || profile.role !== parsed.data.role) {
      return reply.code(404).send({
        error: 'Seeded account not found',
      });
    }

    setSession(reply, profile.id);

    return { user: profile };
  });

  app.get(
    '/me',
    { preHandler: requireAuth },
    async (request) => ({
      user: request.user,
    }),
  );

  app.post('/logout', async (_request, reply) => {
    clearSession(reply);
    return { success: true };
  });
}
