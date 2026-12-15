# Authentication

CampusQuest supports GitHub OAuth, Google OAuth and local development authentication.

## Configuration

Configure the following variables in the local .env file:

- SESSION_SECRET: cryptographically random secret, at least 32 characters.
- DEV_AUTH: enables seeded development accounts outside production.
- MODERATOR_EMAILS: comma-separated moderator email allowlist.
- CORS_ORIGIN: permitted frontend origins.
- GITHUB_CLIENT_ID
- GITHUB_CLIENT_SECRET
- GITHUB_CALLBACK_URL
- GOOGLE_CLIENT_ID
- GOOGLE_CLIENT_SECRET
- GOOGLE_CALLBACK_URL
- VITE_API_URL

Never commit credentials or the local .env file.

## API endpoints

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | /api/auth/config | Development authentication availability |
| GET | /api/auth/providers | Configured OAuth providers |
| GET | /api/auth/github | Start GitHub OAuth |
| GET | /api/auth/github/callback | GitHub callback |
| GET | /api/auth/google | Start Google OAuth |
| GET | /api/auth/google/callback | Google callback |
| POST | /api/auth/dev-login | Seeded development login |
| GET | /api/auth/me | Restore authenticated profile |
| POST | /api/auth/logout | Clear session cookie |

## Development authentication

Run database migrations and seed the database before using development login.

Available accounts:

- student@iiita.ac.in
- mod@iiita.ac.in

The frontend switcher uses actual server-issued sessions.
Development login is disabled in production.

## Security

- Signed HTTP-only session cookies.
- SameSite=Lax and Secure cookies in production.
- Server-side session expiry after 24 hours.
- OAuth state validation, provider matching and PKCE.
- Verified provider email required.
- Moderator roles determined by a case-insensitive server-side allowlist.
- Conflicting provider identities are not automatically linked by email.
- requireAuth returns 401 for unauthenticated requests.
- requireModerator returns 403 for authenticated non-moderators.

Logout clears the browser session cookie. Immediate revocation of a copied
stateless session cookie is not implemented.

## Verification

Local PostgreSQL testing covered student and moderator login, session
restoration, unauthenticated access and logout.

Browser testing covered role switching, conditional Admin navigation
and the logged-out interface.

Automated OAuth tests use mocked provider responses.
Live GitHub and Google OAuth credentials were unavailable, so real
provider authorization was not independently verified.

## AI assistance

ChatGPT assisted with implementation planning, code generation,
debugging, security test design and documentation.
The contributor executed local commands, ran tests and manually
verified the browser authentication flow.
