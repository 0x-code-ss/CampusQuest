import {
  devLogin,
  getAuthConfig,
  getAuthProviders,
  getCurrentUser,
  logout,
  oauthLoginUrl,
  type AuthUser,
  type AuthProviders,
} from './lib/auth';
import { APP_NAME } from '@campusquest/shared';
import { useEffect, useState } from 'react';
import Navbar, { type TabId, type UserRole } from './components/Navbar';
import AdminPage from './features/admin/AdminPage';
import EatsPage from './features/eats/EatsPage';
import ExplorePage from './features/explore/ExplorePage';
import MapPage from './features/map/MapPage';
import ProfilePage from './features/profile/ProfilePage';

interface AppProps {
  initialPath?: string;
  initialRole?: UserRole;
}

const VALID_TABS: ReadonlySet<string> = new Set<TabId>([
  'explore',
  'map',
  'eats',
  'profile',
  'admin',
]);

function resolveTab(pathname: string, role: UserRole): TabId {
  const segment = pathname.replace(/^\/+|\/+$/g, '').split('/')[0] ?? '';
  if (!VALID_TABS.has(segment)) {
    return 'explore';
  }
  if (segment === 'admin' && role !== 'moderator') {
    return 'explore';
  }
  return segment as TabId;
}

function getBrowserPath(fallback?: string): string {
  if (fallback !== undefined) {
    return fallback;
  }
  if (typeof window !== 'undefined') {
    return window.location.pathname;
  }
  return '/explore';
}

export default function App({ initialPath, initialRole = 'student' }: AppProps) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [devAuth, setDevAuth] = useState(false);
  const [providers, setProviders] = useState<AuthProviders>({
    github: false,
    google: false,
  });
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [authError, setAuthError] = useState('');
  const role: UserRole = user?.role ?? initialRole;

  useEffect(() => {
    let active = true;

    async function restoreSession() {
      try {
        const [config, profile, availableProviders] =
          await Promise.all([
            getAuthConfig(),
            getCurrentUser(),
            getAuthProviders(),
          ]);

        if (!active) return;

        setDevAuth(import.meta.env.DEV && config.devAuth);
        setUser(profile);
        setProviders(availableProviders);
      } catch {
        if (active) {
          setAuthError('Unable to connect to authentication service.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void restoreSession();

    return () => {
      active = false;
    };
  }, []);
  const [pathname, setPathname] = useState<string>(() => getBrowserPath(initialPath));

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }
    const handlePopState = () => {
      setPathname(window.location.pathname);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }
    if (!loading && role !== 'moderator' && pathname.startsWith('/admin')) {
      window.history.replaceState(null, '', '/explore');
      setPathname('/explore');
    }
  }, [pathname, role, loading]);

  const activeTab = resolveTab(pathname, role);

  const navigate = (nextPath: `/${TabId}`) => {
    setPathname(nextPath);
    if (typeof window !== 'undefined' && window.location.pathname !== nextPath) {
      window.scrollTo(0, 0);
      window.history.pushState(null, '', nextPath);
    }
  };

  const handleRoleChange = async (nextRole: UserRole) => {
    if (!devAuth || busy || loading) return;

    setBusy(true);
    setAuthError('');

    try {
      const profile = await devLogin(nextRole);
      setUser(profile);

      if (
        profile.role !== 'moderator' &&
        pathname.startsWith('/admin')
      ) {
        navigate('/explore');
      }
    } catch {
      setAuthError('Login failed. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const handleLogout = async () => {
    if (busy) return;

    setBusy(true);
    setAuthError('');

    try {
      await logout();
      setUser(null);
      navigate('/explore');
    } catch {
      setAuthError('Logout failed. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const renderPage = () => {
    switch (activeTab) {
      case 'explore':
        return <ExplorePage onFindFood={() => navigate('/eats')} />;
      case 'map':
        return <MapPage onFindFood={() => navigate('/eats')} />;
      case 'eats':
        return <EatsPage />;
      case 'profile':
        return <ProfilePage role={role} />;
      case 'admin':
        return <AdminPage />;
    }
  };

  return (
    <div className="min-h-screen">
      <Navbar
        appName={APP_NAME}
        activeTab={activeTab}
        role={role}
        onNavigate={navigate}
        onRoleChange={(nextRole) => void handleRoleChange(nextRole)}
        devAuth={devAuth && !loading}
        busy={busy || loading}
        signedIn={Boolean(user)}
        onLogout={() => void handleLogout()}
      />

      <main className="shell pt-5 pb-28 sm:pt-8 lg:pb-12">
        {authError && (
          <p role="alert" className="mb-4 border-2 border-pixel bg-card p-3">
            {authError}
          </p>
        )}

        {loading && (
          <p role="status" className="mb-4 text-sm">
            Restoring session...
          </p>
        )}

        {!loading && user && (
          <p className="mb-4 text-sm">
            Signed in as <strong>{user.displayName}</strong>
            {' '}({user.role})
          </p>
        )}

        {!loading && !user && (
          <section
            aria-label="Sign in"
            className="mb-4 flex flex-wrap items-center gap-3"
          >
            {devAuth && (
              <p className="text-sm">
                Choose Student or Mod to start a development session.
              </p>
            )}

            {providers.github && (
              <a
                className="border-2 border-pixel bg-card px-4 py-2"
                href={oauthLoginUrl('github')}
              >
                Sign in with GitHub
              </a>
            )}

            {providers.google && (
              <a
                className="border-2 border-pixel bg-card px-4 py-2"
                href={oauthLoginUrl('google')}
              >
                Sign in with Google
              </a>
            )}
          </section>
        )}

        {renderPage()}
      </main>
    </div>
  );
}
