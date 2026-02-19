# Multi-Factor Authentication (MFA)

## 1. Purpose

Define MFA behavior for the Node API to harden authentication while preserving current login flow.

Primary factor:
1. username/password or social auth

Second factor:
1. TOTP code (authenticator apps)
2. recovery code fallback

All contract fields use `camelCase`.

## 2. MFA Flow Overview

## 2.1 Login with MFA Enabled

1. Client calls `POST /api/v1/login/`.
2. API verifies primary credentials.
3. If MFA enabled for user:
- API returns `requiresMfa=true` and short-lived `mfaToken`.
- API does not return access/refresh yet.
4. Client calls `POST /api/v1/mfa/verify/` with `mfaToken` + `otpCode`.
5. API returns access/refresh tokens.

## 2.2 Social Login with MFA Enabled

1. Social auth completes primary identity verification.
2. If MFA enabled:
- return `requiresMfa=true` + `mfaToken`.
3. Client completes `POST /api/v1/mfa/verify/`.

## 2.3 Enrollment Flow (Self-Service)

1. Authenticated user calls `POST /api/v1/mfa/enroll/start/`.
2. API returns TOTP secret metadata (`secretBase32`, `otpauthUrl`).
3. User scans in authenticator app.
4. User calls `POST /api/v1/mfa/enroll/verify/` with `otpCode`.
5. API marks MFA enabled and returns one-time recovery codes.

## 2.4 Recovery Flow

If user lost authenticator:
1. Client calls `POST /api/v1/mfa/recovery/` with `mfaToken` + `recoveryCode`.
2. API validates code, consumes it, returns access/refresh.

## 3. Endpoints

Public (pre-auth stage):
1. `POST /api/v1/mfa/challenge/`
2. `POST /api/v1/mfa/verify/`
3. `POST /api/v1/mfa/recovery/`

Authenticated user self-service:
1. `POST /api/v1/mfa/enroll/start/`
2. `POST /api/v1/mfa/enroll/verify/`
3. `POST /api/v1/mfa/disable/`
4. `POST /api/v1/mfa/recovery-codes/rotate/`

## 4. Payload Contracts

## 4.1 Verify Challenge

Request:
```json
{
  "mfaToken": "string",
  "otpCode": "123456"
}
```

Success response:
```json
{
  "access": "jwt",
  "refresh": "jwt",
  "authSessionId": "uuid",
  "requiresMfa": false
}
```

## 4.2 Enrollment Start

Response:
```json
{
  "secretBase32": "JBSWY3DPEHPK3PXP",
  "otpauthUrl": "otpauth://totp/TrustDelivery:user@example.com?secret=...",
  "issuer": "Trust Delivery"
}
```

## 4.3 Enrollment Verify

Response:
```json
{
  "mfaEnabled": true,
  "recoveryCodes": ["AB12CD34", "EF56GH78"]
}
```

## 5. Security Requirements

1. Encrypt MFA secrets at rest.
2. Store recovery codes hashed, never plaintext.
3. Apply max attempts and lockout on invalid OTP/recovery codes.
4. Enforce short TTL for `mfaToken`.
5. Reject replay of consumed recovery codes.
6. Mask OTP and recovery code values in logs.

## 6. Error Codes

1. `MFA_REQUIRED`
2. `MFA_NOT_ENABLED`
3. `MFA_ALREADY_ENABLED`
4. `MFA_CHALLENGE_INVALID`
5. `MFA_CHALLENGE_EXPIRED`
6. `MFA_OTP_INVALID`
7. `MFA_RECOVERY_CODE_INVALID`
8. `MFA_ENROLLMENT_NOT_VERIFIED`

## 7. Configuration

1. `MFA_ENABLED`
2. `MFA_ISSUER_NAME`
3. `MFA_CHALLENGE_TTL_SECONDS`
4. `MFA_MAX_VERIFY_ATTEMPTS`
5. `MFA_TOTP_WINDOW`
6. `MFA_RECOVERY_CODES_COUNT`
7. `MFA_SECRET_ENCRYPTION_KEY`

## 8. Audit Requirements

Record audit events:
1. `auth.mfaChallengeIssued`
2. `auth.mfaVerified`
3. `auth.mfaVerificationFailed`
4. `auth.mfaEnrollmentStarted`
5. `auth.mfaEnrollmentSucceeded`
6. `auth.mfaDisabled`
7. `auth.mfaRecoveryUsed`

Include:
- `userId` (when known)
- `result`
- `correlationId`
- `errorCode` (on failure)

## 9. Test Checklist

1. Login returns `requiresMfa=true` when MFA enabled.
2. Invalid OTP returns deterministic `401`.
3. Expired `mfaToken` returns deterministic `401`.
4. Recovery code success consumes code exactly once.
5. Enrollment cannot complete with invalid OTP.
6. Disable MFA requires valid OTP confirmation.
7. Social login respects MFA policy.
