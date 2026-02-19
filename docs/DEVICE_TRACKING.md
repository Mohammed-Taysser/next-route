# Logged Device Tracking

## 1. Purpose

Define how the Node API tracks logged-in user devices/sessions and allows users to review and revoke them.

This feature is session-based, not push-token based.
All request/response fields use `camelCase`.

## 2. Core Behavior

1. On successful auth (`login`, social exchange/callback, MFA verify/recovery), create an auth session row.
2. Bind refresh-token lifecycle to that auth session.
3. Update session activity (`lastSeenAt`) on refresh and authenticated requests (throttled).
4. Expose self-service APIs for listing and revoking sessions.
5. Revoked sessions can no longer refresh tokens or open new socket-auth sessions.

## 3. Endpoints

Authenticated self-service:
1. `GET /api/v1/auth/devices/`
2. `DELETE /api/v1/auth/devices/{authSessionId}/`
3. `POST /api/v1/auth/devices/revoke-others/`

Notes:
1. Users can only manage their own sessions.
2. Current session revoke must force re-auth on next request.

## 4. Data Contract

Session item shape:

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

## 5. Security Rules

1. Store refresh token identifier (`jti`) hashed, never plaintext token.
2. If device fingerprint is provided, hash before persistence.
3. Revoke action must be atomic and idempotent.
4. Enforce optional max active sessions per user.
5. Keep IP/user-agent capture configurable.

## 6. Error Codes

1. `AUTH_SESSION_NOT_FOUND`
2. `AUTH_SESSION_ALREADY_REVOKED`
3. `AUTH_SESSION_REVOKE_FORBIDDEN`
4. `AUTH_SESSION_LIMIT_EXCEEDED`

## 7. Audit Events

1. `auth.sessionCreated`
2. `auth.sessionSeen`
3. `auth.sessionRevoked`
4. `auth.sessionsRevokedOthers`

Include:
- `actorUserId`
- `authSessionId`
- `result`
- `correlationId`

## 8. Required Configuration

1. `DEVICE_TRACKING_ENABLED`
2. `DEVICE_SESSION_MAX_PER_USER`
3. `DEVICE_SESSION_IDLE_TIMEOUT_DAYS`
4. `DEVICE_SESSION_CAPTURE_IP`
5. `DEVICE_FINGERPRINT_REQUIRED`

## 9. Test Checklist

1. Login creates a new session record.
2. `GET /auth/devices` returns current and previous active sessions with deterministic ordering.
3. Revoked session cannot refresh token.
4. `revoke-others` keeps only current session active.
5. User cannot revoke another user session id.
