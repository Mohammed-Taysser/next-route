# Auth and Identity

## 1. Purpose and Scope

This document is the single source of truth for auth-related behavior in NextRoute.

In scope:

1. password and social authentication
2. MFA enrollment and challenge verification
3. logged device/session lifecycle and revocation
4. token refresh lifecycle
5. privileged impersonation (`switch-user`)

Out of scope:

1. frontend UI/UX
2. provider console setup walkthroughs
3. legacy framework implementation details

## 2. Core Concepts

1. `accessToken`: short-lived JWT for API access.
2. `refreshToken`: long-lived token used to obtain new access tokens.
3. `authSessionId`: server-side session identity for one logged device.
4. `mfaToken`: temporary token proving primary auth before second-factor verification.
5. `deviceFingerprint`: client-provided stable identifier (optional policy).
6. `switch-user`: controlled impersonation flow for `SUPER_ADMIN`.

## 3. Endpoint Catalog (Categorized)

### 3.1 Core Auth

1. `POST /api/v1/login/`
2. `POST /api/v1/token/refresh/`
3. `POST /api/v1/forgot-password/`
4. `POST /api/v1/reset-password/`
5. `POST /api/v1/auth/email-verification/send/`
6. `POST /api/v1/auth/email-verification/verify/`

### 3.2 Social Auth

1. `GET /api/v1/auth/social/{provider}/start/`
2. `GET /api/v1/auth/social/{provider}/callback/`
3. `POST /api/v1/auth/social/{provider}/exchange/`

Allowed providers:

1. `google`
2. `facebook`
3. `github`

### 3.3 MFA

1. `POST /api/v1/mfa/challenge/`
2. `POST /api/v1/mfa/verify/`
3. `POST /api/v1/mfa/recovery/`
4. `POST /api/v1/mfa/enroll/start/`
5. `POST /api/v1/mfa/enroll/verify/`
6. `POST /api/v1/mfa/disable/`
7. `POST /api/v1/mfa/recovery-codes/rotate/`

### 3.4 Device Sessions

1. `GET /api/v1/auth/devices/`
2. `DELETE /api/v1/auth/devices/{authSessionId}/`
3. `POST /api/v1/auth/devices/revoke-others/`

### 3.5 Impersonation

1. `POST /api/v1/auth/switch-user/` (`SUPER_ADMIN` only)

## 4. Contract by Flow

### 4.1 Login (Password or Social Exchange)

Primary auth success has two possible outcomes:

1. MFA not required: return `accessToken`, `refreshToken`, `authSessionId`.
2. MFA required: return `{ requiresMfa, mfaToken, mfaMethods }` only.

Rules:

1. never issue app JWT while MFA is pending.
2. every successful auth creates one `authSessionId`.
3. when max sessions policy is enabled, enforce deterministic eviction/rejection.

### 4.2 Refresh Token

Rules:

1. refresh must fail for revoked/expired session.
2. refresh should rotate token identifiers where policy requires.
3. refresh must keep session linkage (`authSessionId`) consistent.

### 4.3 MFA Enrollment and Verification

Enrollment:

1. `mfa/enroll/start` creates pending enrollment secret.
2. `mfa/enroll/verify` activates enrollment only on valid OTP.

Challenge:

1. `mfa/challenge` creates short-lived `mfaToken`.
2. `mfa/verify` validates TOTP against policy window and attempt limits.
3. `mfa/recovery` consumes one recovery code (single-use).

### 4.4 Device Session Management

Rules:

1. list endpoint returns current user sessions only.
2. revoke one session is idempotent.
3. revoke others keeps current session active and revokes the rest atomically.
4. revoked sessions cannot be used for refresh or socket auth.

Session response shape:

```json
{
  "authSessionId": "uuid",
  "deviceName": "iPhone 15",
  "deviceOs": "iOS 18",
  "appVersion": "1.4.2",
  "deviceFingerprint": "sha256:...",
  "ipAddress": "203.0.113.10",
  "userAgent": "Mozilla/5.0 ...",
  "authMethod": "password",
  "loginAt": "2026-02-19T12:00:00Z",
  "lastSeenAt": "2026-02-19T12:05:00Z",
  "isCurrent": true,
  "isRevoked": false,
  "revokedAt": null
}
```

### 4.5 Switch User

Rules:

1. only `SUPER_ADMIN` can call `switch-user`.
2. non-empty reason is required when `SWITCH_USER_REQUIRE_REASON=true`.
3. impersonation must be fully audited with actor and target identities.
4. target user must exist and be eligible for login context.

## 5. State Models

### 5.1 Auth Session State

1. `active`: usable for refresh and protected routes.
2. `revoked`: permanently blocked (`revokedAt` set).
3. `expired`: blocked by TTL/idle policy.

### 5.2 MFA Challenge State

1. `issued`: valid challenge window.
2. `verified`: terminal success.
3. `expired`: TTL exceeded.
4. `blocked`: attempt limit exceeded.

### 5.3 Impersonation State

1. `requested`: request validated.
2. `issued`: impersonation token/session created.
3. `ended`: explicit end or token expiry/revocation.

## 6. Security Requirements (Categorized)

### 6.1 Token and Secret Handling

1. never log raw provider tokens, OTP codes, recovery codes, or refresh tokens.
2. store refresh token identifiers hashed.
3. encrypt MFA secrets at rest.
4. store recovery codes hashed.

### 6.2 Social Auth Integrity

1. enforce OAuth `state` validation on callback/exchange.
2. enforce provider allowlist (`google|facebook|github`).
3. reject unverified provider email when policy requires verification.

### 6.3 Session Safety

1. revoke operations must be atomic and idempotent.
2. enforce optional max active sessions per user.
3. optionally require `deviceFingerprint` for login/exchange.

### 6.4 Privileged Access Safety

1. `switch-user` requires strict role guard (`SUPER_ADMIN`).
2. switch reason must be validated.
3. every switch action must emit audit trace with correlation id.

## 7. Error Codes (Grouped)

### 7.1 Social

1. `SOCIAL_PROVIDER_NOT_SUPPORTED`
2. `SOCIAL_TOKEN_INVALID`
3. `SOCIAL_STATE_INVALID`
4. `SOCIAL_EMAIL_NOT_VERIFIED`
5. `SOCIAL_ACCOUNT_CONFLICT`
6. `SOCIAL_CALLBACK_FAILED`

### 7.2 MFA

1. `MFA_REQUIRED`
2. `MFA_NOT_ENABLED`
3. `MFA_ALREADY_ENABLED`
4. `MFA_CHALLENGE_INVALID`
5. `MFA_CHALLENGE_EXPIRED`
6. `MFA_OTP_INVALID`
7. `MFA_RECOVERY_CODE_INVALID`
8. `MFA_ENROLLMENT_NOT_VERIFIED`

### 7.3 Sessions and Impersonation

1. `AUTH_SESSION_NOT_FOUND`
2. `AUTH_SESSION_ALREADY_REVOKED`
3. `AUTH_SESSION_REVOKE_FORBIDDEN`
4. `AUTH_SESSION_LIMIT_EXCEEDED`
5. `SWITCH_USER_FORBIDDEN`
6. `SWITCH_USER_TARGET_NOT_FOUND`
7. `SWITCH_USER_REASON_REQUIRED`

## 8. Endpoint to Error Coverage

| Endpoint Group                 | Required Error Coverage                                                                                               |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------------- |
| `POST /login`, social exchange | `INVALID_CREDENTIALS`, `USER_BLOCKED`, social codes, `MFA_REQUIRED`, `AUTH_SESSION_LIMIT_EXCEEDED`                    |
| `POST /token/refresh`          | `UNAUTHORIZED`, `TOKEN_EXPIRED`, `TOKEN_INVALID`, `AUTH_SESSION_NOT_FOUND`, `AUTH_SESSION_ALREADY_REVOKED`            |
| MFA endpoints                  | MFA code family + `RATE_LIMITED` + `UNAUTHORIZED` where applicable                                                    |
| Device endpoints               | `AUTH_SESSION_NOT_FOUND`, `AUTH_SESSION_ALREADY_REVOKED`, `AUTH_SESSION_REVOKE_FORBIDDEN`                             |
| `POST /auth/switch-user`       | `SWITCH_USER_FORBIDDEN`, `SWITCH_USER_TARGET_NOT_FOUND`, `SWITCH_USER_REASON_REQUIRED`, `AUTH_SESSION_LIMIT_EXCEEDED` |

Reference:

1. `docs/reference/ERROR_CATALOG.md`
2. `docs/operations/TROUBLESHOOTING.md`

## 9. Configuration Matrix (Grouped)

### 9.1 JWT

1. `JWT_ACCESS_SECRET`
2. `JWT_REFRESH_SECRET`
3. `JWT_ACCESS_TTL`
4. `JWT_REFRESH_TTL`

### 9.2 Social Auth

1. `OAUTH_SOCIAL_ENABLED`
2. `OAUTH_ALLOWED_PROVIDERS`
3. `OAUTH_CALLBACK_BASE_URL`
4. provider credentials and redirect URIs:
   - `OAUTH_GOOGLE_CLIENT_ID`, `OAUTH_GOOGLE_CLIENT_SECRET`, `OAUTH_GOOGLE_REDIRECT_URI`
   - `OAUTH_FACEBOOK_CLIENT_ID`, `OAUTH_FACEBOOK_CLIENT_SECRET`, `OAUTH_FACEBOOK_REDIRECT_URI`
   - `OAUTH_GITHUB_CLIENT_ID`, `OAUTH_GITHUB_CLIENT_SECRET`, `OAUTH_GITHUB_REDIRECT_URI`

### 9.3 MFA

1. `MFA_ENABLED`
2. `MFA_ISSUER_NAME`
3. `MFA_CHALLENGE_TTL_SECONDS`
4. `MFA_MAX_VERIFY_ATTEMPTS`
5. `MFA_TOTP_WINDOW`
6. `MFA_RECOVERY_CODES_COUNT`
7. `MFA_SECRET_ENCRYPTION_KEY`

### 9.4 Device Tracking

1. `DEVICE_TRACKING_ENABLED`
2. `DEVICE_SESSION_MAX_PER_USER`
3. `DEVICE_SESSION_IDLE_TIMEOUT_DAYS`
4. `DEVICE_SESSION_CAPTURE_IP`
5. `DEVICE_FINGERPRINT_REQUIRED`

### 9.5 Impersonation

1. `SWITCH_USER_ENABLED`
2. `SWITCH_USER_REQUIRE_REASON`

Reference:

1. `docs/operations/ENV_AND_CONFIG.md`

## 10. Audit Logging Contract

Required auth audit events:

1. `auth.socialLoginStarted`
2. `auth.socialLoginSucceeded`
3. `auth.socialLoginFailed`
4. `auth.mfaChallengeIssued`
5. `auth.mfaVerified`
6. `auth.mfaVerificationFailed`
7. `auth.mfaEnrollmentStarted`
8. `auth.mfaEnrollmentSucceeded`
9. `auth.mfaDisabled`
10. `auth.mfaRecoveryUsed`
11. `auth.sessionCreated`
12. `auth.sessionSeen`
13. `auth.sessionRevoked`
14. `auth.sessionsRevokedOthers`
15. `auth.switchUserStarted`
16. `auth.switchUserSucceeded`
17. `auth.switchUserFailed`

Required audit fields:

1. `actorUserId`
2. `impersonatedUserId` (if applicable)
3. `authSessionId` (if applicable)
4. `provider` (for social flows)
5. `result` (`success|failure`)
6. `correlationId`
7. `errorCode` (for failure paths)

Reference:

1. `docs/domain/AUDIT_LOGGING.md`

## 11. Test Checklist (Categorized)

### 11.1 Authentication

1. password and social login produce correct token or MFA-challenge response.
2. blocked/inactive users are denied deterministically.

### 11.2 MFA

1. `requiresMfa` path blocks token issuance before verify/recovery.
2. challenge TTL and max-attempt limits are enforced.
3. recovery code is single-use and cannot be replayed.

### 11.3 Device Sessions

1. `authSessionId` is created on successful auth path.
2. list/revoke/revoke-others enforce ownership and idempotency.
3. revoked session cannot refresh token or open socket auth.

### 11.4 Switch User

1. only `SUPER_ADMIN` can impersonate.
2. reason-required policy is enforced.
3. actor/target context is written to audit logs.

## 12. Operational Notes

1. keep this document in sync with `docs/reference/ERROR_CATALOG.md` and `docs/operations/ENV_AND_CONFIG.md`.
2. if any auth endpoint contract changes, update:
   - `docs/contracts/API_CONTRACT_SNAPSHOT.md`
   - `docs/OPENAPI.yaml`
   - `docs/contracts/PARITY_MATRIX.md`
