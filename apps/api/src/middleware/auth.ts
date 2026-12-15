import type { Profile } from '@prisma/client';
import type { FastifyReply, FastifyRequest } from 'fastify';
import { prisma } from '../lib/prisma.js';

export const SESSION_COOKIE = 'campusquest_session';
export const SESSION_MAX_AGE = 60 * 60 * 24;

declare module 'fastify' {
  interface FastifyRequest {
    user: Profile | null;
  }
}

export function setSession(
  reply: FastifyReply,
  profileId: string,
): void {
  const expiresAt = Date.now() + SESSION_MAX_AGE * 1000;
  const payload = JSON.stringify({ profileId, expiresAt });

  reply.setCookie(SESSION_COOKIE, payload, {
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    signed: true,
    maxAge: SESSION_MAX_AGE,
  });
}

export function clearSession(reply: FastifyReply): void {
  reply.clearCookie(SESSION_COOKIE, {
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
  });
}

export async function requireAuth(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<FastifyReply | void> {
  request.user = null;

  const cookie = request.cookies[SESSION_COOKIE];

  if (!cookie) {
    return reply.code(401).send({ error: 'Authentication required' });
  }

  const session = request.unsignCookie(cookie);

  if (!session.valid || !session.value) {
    clearSession(reply);
    return reply.code(401).send({ error: 'Invalid session' });
  }

  let profileId: string;

  try {
    const payload = JSON.parse(session.value);

    if (
      typeof payload.profileId !== 'string' ||
      !payload.profileId ||
      typeof payload.expiresAt !== 'number' ||
      !Number.isFinite(payload.expiresAt) ||
      payload.expiresAt <= Date.now()
    ) {
      throw new Error('Invalid or expired session');
    }

    profileId = payload.profileId;
  } catch {
    clearSession(reply);
    return reply.code(401).send({ error: 'Invalid or expired session' });
  }

  const user = await prisma.profile.findUnique({
    where: { id: profileId },
  });

  if (!user) {
    clearSession(reply);
    return reply.code(401).send({ error: 'User not found' });
  }

  request.user = user;
}

export async function requireModerator(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<FastifyReply | void> {
  await requireAuth(request, reply);

  if (reply.sent) return reply;

  if (request.user?.role !== 'moderator') {
    return reply.code(403).send({ error: 'Moderator access required' });
  }
}
