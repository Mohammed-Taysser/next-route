# OAuth and Social Login

## 1. Purpose

Define Node API behavior for social authentication providers:
1. Google
2. Facebook
3. GitHub

All social auth contracts use `camelCase`.

## 2. Supported Flows

## 2.1 Browser Redirect Flow

1. Client calls `GET /api/v1/auth/social/{provider}/start/`.
2. API returns provider authorization URL and state metadata.
3. Client redirects user to provider consent screen.
4. Provider redirects back to `GET /api/v1/auth/social/{provider}/callback/`.
5. API validates state, exchanges code, resolves user:
- if MFA not required: returns app JWT tokens.
- if MFA required: returns `requiresMfa=true` + `mfaToken` (no app JWT yet).

## 2.2 Token Exchange Flow (Mobile / SPA)

1. Client obtains provider token using provider SDK.
2. Client calls `POST /api/v1/auth/social/{provider}/exchange/`.
3. API verifies provider token, resolves user:
- if MFA not required: returns app JWT tokens.
- if MFA required: returns `requiresMfa=true` + `mfaToken` (no app JWT yet).

## 3. Endpoints

1. `GET /api/v1/auth/social/{provider}/start/`
- no auth required
- returns `{ provider, authUrl, state, expiresInSeconds }`

2. `GET /api/v1/auth/social/{provider}/callback/`
- no auth required
- query: `code`, `state`
- returns one of:
  - JWT pair + user summary + `authSessionId`
  - `{ requiresMfa, mfaToken, mfaMethods }`

3. `POST /api/v1/auth/social/{provider}/exchange/`
- no auth required
- body:
```json
{
  "providerToken": "string",
  "tokenType": "idToken",
  "redirectUri": "https://app.example.com/callback"
}
```
- returns JWT pair + user summary
- returns one of:
  - JWT pair + user summary + `authSessionId`
  - `{ requiresMfa, mfaToken, mfaMethods }`

## 4. Provider Mapping Notes

## 4.1 Google
- Prefer ID token verification (`tokenType=idToken`) for mobile/web SDK flows.
- Validate issuer, audience (`clientId`), expiry.

## 4.2 Facebook
- Validate access token via Graph API token debug/introspection path.
- Require verified email when email is needed for account matching.

## 4.3 GitHub
- Uses OAuth code exchange for access token.
- Email may require additional API call if private.

## 5. Account Linking and User Resolution

Resolution order:
1. Existing social identity mapping by `(provider, providerSubject)`.
2. Existing local user by verified email (if policy allows linking).
3. Create new user profile with role policy default (recommended: constrained user role).

Required table (concept):
- `socialIdentity`
  - `provider` (`google|facebook|github`)
  - `providerSubject` (provider user id)
  - `userId` (internal user)
  - unique `(provider, providerSubject)`

## 6. Security Requirements

1. Validate OAuth `state` for redirect flow.
2. Use PKCE where provider flow requires/recommends it.
3. Never log raw provider tokens.
4. Enforce TLS on callback and frontend redirect URIs.
5. Apply auth endpoint rate limiting.
6. Restrict allowed redirect URIs via allowlist.

## 7. Error Contract

Use standard error format from `docs/ERROR_CATALOG.md`.

Social-specific codes:
1. `SOCIAL_PROVIDER_NOT_SUPPORTED`
2. `SOCIAL_TOKEN_INVALID`
3. `SOCIAL_STATE_INVALID`
4. `SOCIAL_EMAIL_NOT_VERIFIED`
5. `SOCIAL_ACCOUNT_CONFLICT`
6. `SOCIAL_CALLBACK_FAILED`

## 8. Required Configuration

Core:
1. `OAUTH_SOCIAL_ENABLED`
2. `OAUTH_ALLOWED_PROVIDERS`
3. `OAUTH_CALLBACK_BASE_URL`
4. `OAUTH_STATE_TTL_SECONDS`

Google:
1. `OAUTH_GOOGLE_CLIENT_ID`
2. `OAUTH_GOOGLE_CLIENT_SECRET`
3. `OAUTH_GOOGLE_REDIRECT_URI`

Facebook:
1. `OAUTH_FACEBOOK_CLIENT_ID`
2. `OAUTH_FACEBOOK_CLIENT_SECRET`
3. `OAUTH_FACEBOOK_REDIRECT_URI`

GitHub:
1. `OAUTH_GITHUB_CLIENT_ID`
2. `OAUTH_GITHUB_CLIENT_SECRET`
3. `OAUTH_GITHUB_REDIRECT_URI`

## 9. Audit Requirements

Each social login attempt must write audit events:
1. `auth.socialLoginStarted`
2. `auth.socialLoginSucceeded`
3. `auth.socialLoginFailed`

Include:
- `provider`
- `result`
- `correlationId`
- `errorCode` (on failure)

## 10. Testing Checklist

1. Provider not supported -> deterministic `400`.
2. Invalid/expired provider token -> deterministic `401`.
3. Invalid state -> deterministic `401`.
4. Existing linked account login success.
5. Verified-email linking policy behavior.
6. Account conflict behavior (`SOCIAL_ACCOUNT_CONFLICT`).
7. Audit event generation for success/failure.
