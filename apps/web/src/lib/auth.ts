export type UserRole = 'student' | 'moderator';

export interface AuthUser {
  id: string;
  email: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
  role: UserRole;
}

export interface AuthConfig {
  devAuth: boolean;
}

export interface AuthProviders {
  github: boolean;
  google: boolean;
}

const API_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:3001'
).replace(/\/+$/, '');

async function authRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const response = await fetch(`${API_URL}/api/auth${path}`, {
    ...options,
    credentials: 'include',
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error(`Authentication request failed (${response.status})`);
  }

  return (await response.json()) as T;
}

export function getAuthConfig(): Promise<AuthConfig> {
  return authRequest<AuthConfig>('/config');
}

export function getAuthProviders(): Promise<AuthProviders> {
  return authRequest<AuthProviders>('/providers');
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  const response = await fetch(`${API_URL}/api/auth/me`, {
    credentials: 'include',
    cache: 'no-store',
  });

  if (response.status === 401) {
    return null;
  }

  if (!response.ok) {
    throw new Error('Unable to restore session');
  }

  const result = (await response.json()) as {
    user: AuthUser;
  };

  return result.user;
}

export async function devLogin(role: UserRole): Promise<AuthUser> {
  const result = await authRequest<{ user: AuthUser }>('/dev-login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ role }),
  });

  return result.user;
}

export async function logout(): Promise<void> {
  await authRequest<{ success: boolean }>('/logout', {
    method: 'POST',
  });
}

export function oauthLoginUrl(provider: 'github' | 'google'): string {
  return `${API_URL}/api/auth/${provider}`;
}
