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
): Promise<void> {
  request.user = null;

  const cookie = request.cookies[SESSION_COOKIE];

  if (!cookie) {
    reply.code(401).send({ error: 'Authentication required' });
    return;
  }

  const session = request.unsignCookie(cookie);

  if (!session.valid || !session.value) {
    clearSession(reply);
    reply.code(401).send({ error: 'Invalid session' });
    return;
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
    reply.code(401).send({ error: 'Invalid or expired session' });
    return;
  }

  const user = await prisma.profile.findUnique({
    where: { id: profileId },
  });

  if (!user) {
    clearSession(reply);
    reply.code(401).send({ error: 'User not found' });
    return;
  }

  request.user = user;
}

export async function requireModerator(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  await requireAuth(request, reply);

  if (reply.sent) return;

  if (request.user?.role !== 'moderator') {
    reply.code(403).send({ error: 'Moderator access required' });
  }
}
