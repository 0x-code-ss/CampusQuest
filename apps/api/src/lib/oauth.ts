import { createHash, randomBytes } from 'node:crypto';
import { prisma } from './prisma.js';

export type OAuthProvider = 'github' | 'google';

export interface OAuthIdentity {
  provider: OAuthProvider;
  providerId: string;
  email: string;
  displayName: string;
  avatarUrl: string | null;
}

export function getRoleForEmail(email: string): 'student' | 'moderator' {
  const moderators = (process.env.MODERATOR_EMAILS ?? '')
    .split(',')
    .map((value) => value.trim().toLowerCase())
    .filter(Boolean);

  return moderators.includes(email.trim().toLowerCase())
    ? 'moderator'
    : 'student';
}

export function createOAuthState() {
  const state = randomBytes(32).toString('base64url');
  const verifier = randomBytes(32).toString('base64url');

  const challenge = createHash('sha256')
    .update(verifier)
    .digest('base64url');

  return { state, verifier, challenge };
}

export function getOAuthConfig(provider: OAuthProvider) {
  const prefix = provider.toUpperCase();

  const clientId = process.env[`${prefix}_CLIENT_ID`];
  const clientSecret = process.env[`${prefix}_CLIENT_SECRET`];
  const callbackUrl = process.env[`${prefix}_CALLBACK_URL`];

  if (!clientId || !clientSecret || !callbackUrl) {
    return null;
  }

  return { clientId, clientSecret, callbackUrl };
}

export async function saveOAuthProfile(identity: OAuthIdentity) {
  const email = identity.email.trim().toLowerCase();

  const existing = await prisma.profile.findUnique({
    where: {
      provider_providerId: {
        provider: identity.provider,
        providerId: identity.providerId,
      },
    },
  });

  const emailOwner = await prisma.profile.findUnique({
    where: { email },
  });

  if (emailOwner && emailOwner.id !== existing?.id) {
    throw new Error('Email already belongs to another account');
  }

  const data = {
    email,
    displayName: identity.displayName,
    avatarUrl: identity.avatarUrl,
    role: getRoleForEmail(email),
  };

  const username = `oauth_${createHash('sha256')
    .update(`${identity.provider}:${identity.providerId}`)
    .digest('hex')
    .slice(0, 24)}`;

  return prisma.profile.upsert({
    where: {
      provider_providerId: {
        provider: identity.provider,
        providerId: identity.providerId,
      },
    },
    update: data,
    create: {
      ...data,
      username,
      provider: identity.provider,
      providerId: identity.providerId,
    },
  });
}

export function getAuthorizationUrl(
  provider: OAuthProvider,
  state: string,
  challenge: string,
): string {
  const config = getOAuthConfig(provider);

  if (!config) {
    throw new Error('OAuth provider is not configured');
  }

  const url = new URL(
    provider === 'github'
      ? 'https://github.com/login/oauth/authorize'
      : 'https://accounts.google.com/o/oauth2/v2/auth',
  );

  url.searchParams.set('client_id', config.clientId);
  url.searchParams.set('redirect_uri', config.callbackUrl);
  url.searchParams.set('response_type', 'code');
  url.searchParams.set('state', state);
  url.searchParams.set('code_challenge', challenge);
  url.searchParams.set('code_challenge_method', 'S256');
  url.searchParams.set(
    'scope',
    provider === 'github'
      ? 'read:user user:email'
      : 'openid email profile',
  );

  return url.toString();
}

async function fetchJson<T>(
  url: string,
  options: RequestInit = {},
): Promise<T> {
  const response = await fetch(url, {
    ...options,
    redirect: 'error',
    signal: AbortSignal.timeout(10000),
  });

  if (!response.ok) {
    throw new Error('OAuth provider request failed');
  }

  return (await response.json()) as T;
}

export async function exchangeOAuthCode(
  provider: OAuthProvider,
  code: string,
  verifier: string,
): Promise<string> {
  const config = getOAuthConfig(provider);

  if (!config) {
    throw new Error('OAuth provider is not configured');
  }

  const body = new URLSearchParams({
    client_id: config.clientId,
    client_secret: config.clientSecret,
    code,
    code_verifier: verifier,
    redirect_uri: config.callbackUrl,
    grant_type: 'authorization_code',
  });

  const result = await fetchJson<{
    access_token?: string;
    error?: string;
  }>(
    provider === 'github'
      ? 'https://github.com/login/oauth/access_token'
      : 'https://oauth2.googleapis.com/token',
    {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body,
    },
  );

  if (
    result.error ||
    typeof result.access_token !== 'string' ||
    !result.access_token
  ) {
    throw new Error('OAuth token exchange failed');
  }

  return result.access_token;
}

export async function fetchOAuthIdentity(
  provider: OAuthProvider,
  token: string,
): Promise<OAuthIdentity> {
  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: 'application/json',
    'User-Agent': 'CampusQuest',
  };

  if (provider === 'github') {
    const user = await fetchJson<{
      id: number;
      login: string;
      name: string | null;
      avatar_url: string | null;
    }>('https://api.github.com/user', { headers });

    const emails = await fetchJson<
      Array<{
        email: string;
        primary: boolean;
        verified: boolean;
      }>
    >('https://api.github.com/user/emails', { headers });

    const email = emails.find(
      (entry) => entry.primary === true && entry.verified === true,
    );

    if (
      !email ||
      typeof email.email !== 'string' ||
      !email.email.includes('@') ||
      !Number.isSafeInteger(user.id) ||
      user.id <= 0
    ) {
      throw new Error('Verified GitHub identity required');
    }

    return {
      provider,
      providerId: String(user.id),
      email: email.email,
      displayName: user.name || user.login,
      avatarUrl: user.avatar_url ?? null,
    };
  }

  const user = await fetchJson<{
    sub: string;
    email: string;
    email_verified: boolean;
    name?: string;
    picture?: string;
    hd?: string;
  }>(
    'https://openidconnect.googleapis.com/v1/userinfo',
    { headers },
  );

  if (
    typeof user.sub !== 'string' ||
    !user.sub ||
    typeof user.email !== 'string' ||
    !user.email.includes('@') ||
    user.email_verified !== true
  ) {
    throw new Error('Verified Google identity required');
  }

  const domain = user.email.split('@').pop()?.toLowerCase();

  if (
    getRoleForEmail(user.email) === 'moderator' &&
    domain !== 'gmail.com' &&
    (!user.hd || user.hd.toLowerCase() !== domain)
  ) {
    throw new Error('Google cannot establish moderator email ownership');
  }

  return {
    provider,
    providerId: user.sub,
    email: user.email,
    displayName: user.name || user.email.split('@')[0] || 'Campus Explorer',
    avatarUrl: user.picture ?? null,
  };
}
