# Error Catalog

## 1. Purpose and Error Response Format

This document defines canonical API error contracts and how they map to business domains.

Goals:

1. deterministic client-facing error behavior
2. shared machine-readable codes across API, worker, and system paths
3. consistent operational triage and alert routing

```json
{
  "error": "Human readable message",
  "code": "MACHINE_READABLE_CODE",
  "details": {}
}
```

Response rules:

1. `code` is stable and used by clients for logic.
2. `error` is human-readable and localizable.
3. `details` is optional and should include only safe debugging context.
4. never include secrets/tokens/passwords in `error` or `details`.

## 2. Standard Errors

| HTTP | Code                      | Meaning                       |
| ---- | ------------------------- | ----------------------------- |
| 400  | `VALIDATION_ERROR`        | Invalid payload/query/path    |
| 401  | `UNAUTHORIZED`            | Missing/invalid token         |
| 403  | `FORBIDDEN`               | Role/permission denied        |
| 404  | `NOT_FOUND`               | Resource not found            |
| 409  | `CONFLICT`                | Concurrency or state conflict |
| 410  | `GONE`                    | Expired offer/window          |
| 422  | `BUSINESS_RULE_VIOLATION` | Domain rule failed            |
| 429  | `RATE_LIMITED`            | Too many requests             |
| 500  | `INTERNAL_ERROR`          | Unexpected server error       |
| 503  | `DEPENDENCY_UNAVAILABLE`  | DB/Redis/queue unavailable    |

## 2.1 State Machine Alignment

1. Transition-related errors in this catalog are constrained by `docs/domain/STATE_MACHINES.md`.
2. If endpoint behavior and state machine guards conflict, state machine guards are the source of truth and endpoint docs must be updated.

## 2.2 Error Handling Rules

1. Prefer the most specific domain code over generic `BUSINESS_RULE_VIOLATION`.
2. Use one primary code per failure path; avoid stacking multiple codes in one response.
3. Repeat calls for idempotent endpoints should return deterministic code or success contract.
4. For concurrency conflicts, prioritize `CONFLICT` with explicit machine codes (for example `DISPATCH_LOCK_TIMEOUT`).

## 3. Domain-Specific Error Codes (Categorized)

### Auth

- `INVALID_CREDENTIALS`
- `TOKEN_EXPIRED`
- `TOKEN_INVALID`
- `SOCIAL_PROVIDER_NOT_SUPPORTED`
- `SOCIAL_TOKEN_INVALID`
- `SOCIAL_STATE_INVALID`
- `SOCIAL_EMAIL_NOT_VERIFIED`
- `SOCIAL_ACCOUNT_CONFLICT`
- `SOCIAL_CALLBACK_FAILED`
- `MFA_REQUIRED`
- `MFA_NOT_ENABLED`
- `MFA_ALREADY_ENABLED`
- `MFA_CHALLENGE_INVALID`
- `MFA_CHALLENGE_EXPIRED`
- `MFA_OTP_INVALID`
- `MFA_RECOVERY_CODE_INVALID`
- `MFA_ENROLLMENT_NOT_VERIFIED`
- `AUTH_SESSION_NOT_FOUND`
- `AUTH_SESSION_ALREADY_REVOKED`
- `AUTH_SESSION_REVOKE_FORBIDDEN`
- `AUTH_SESSION_LIMIT_EXCEEDED`
- `USER_NOT_ACTIVE`
- `USER_BLOCKED`
- `USER_EMAIL_NOT_VERIFIED`
- `RESET_TOKEN_NOT_FOUND`
- `RESET_TOKEN_EXPIRED`
- `RESET_TOKEN_INVALID`
- `EMAIL_VERIFICATION_TOKEN_EXPIRED`
- `EMAIL_VERIFICATION_TOKEN_INVALID`
- `EMAIL_ALREADY_VERIFIED`
- `SWITCH_USER_FORBIDDEN`
- `SWITCH_USER_TARGET_NOT_FOUND`
- `SWITCH_USER_REASON_REQUIRED`

### API versioning

- `API_VERSION_UNSUPPORTED`
- `API_VERSION_HEADER_INVALID`
- `API_VERSION_REQUIRED`
- `API_VERSION_MISMATCH`

### Validation and numeric

- `NUMERIC_VALUE_NOT_FINITE`
- `RESOURCE_ALREADY_CLOSED`

### Riders and shifts

- `RIDER_ON_TRIP`
- `SHIFT_NOT_FOUND`
- `SHIFT_ALREADY_ENDED`
- `SHIFT_ENDED_CANNOT_SET_AVAILABLE`
- `INVALID_GEOFENCE_COORDINATES`
- `INVALID_MOBILE_NO`

### Dispatch requests and dispatch

- `DISPATCH_REQUEST_ALREADY_ACCEPTED`
- `DISPATCH_REQUEST_OFFER_EXPIRED`
- `DISPATCH_REQUEST_NOT_PENDING`
- `RIDER_NOT_ELIGIBLE`
- `NO_ELIGIBLE_RIDERS`
- `DISPATCH_LOCK_TIMEOUT`

### Orders and trips

- `INVALID_STATE_TRANSITION`
- `RETURN_REASON_REQUIRED`
- `ORDER_NOT_RETURNED`
- `ORDER_ALREADY_RETURN_CONFIRMED`
- `TRIP_HAS_ACTIVE_ORDERS`
- `TRIP_ALREADY_ENDED`
- `REASSIGN_TARGET_RIDER_NOT_ON_TRIP`

### Stores and pricing

- `STORE_IDS_EMPTY`
- `STORE_NOT_FOUND`
- `PRICE_LIST_NOT_FOUND`
- `PRICE_ADJUSTMENT_INVALID_RANGE`
- `DELIVERY_FEE_NEGATIVE_OR_ZERO`

### Invoices and reports

- `INVOICE_ALREADY_EXISTS_FOR_PERIOD`
- `ORDER_NOT_DELIVERED`
- `ORDER_ALREADY_INVOICED`
- `INVOICE_ALREADY_SUBMITTED`
- `INVOICE_CALC_INPUT_INVALID`
- `UNSUPPORTED_EXPORT_FORMAT`
- `EXPORT_LIMIT_EXCEEDED`
- `REPORT_WINDOW_INVALID`
- `REPORT_RANGE_TOO_LARGE`
- `REPORT_TYPE_UNSUPPORTED`
- `REPORT_JOB_NOT_FOUND`
- `REPORT_JOB_NOT_READY`
- `REPORT_JOB_FAILED`
- `REPORT_QUERY_TIMEOUT`

### Loyalty

- `LOYALTY_DISABLED`
- `LOYALTY_ACCOUNT_NOT_FOUND`
- `LOYALTY_REWARD_NOT_FOUND`
- `LOYALTY_REWARD_INACTIVE`
- `LOYALTY_POINTS_INSUFFICIENT`
- `LOYALTY_REDEEM_LIMIT_REACHED`
- `LOYALTY_ADJUSTMENT_INVALID`
- `LOYALTY_IDEMPOTENCY_CONFLICT`
- `LOYALTY_NEGATIVE_BALANCE_BLOCKED`

### Customer feedback

- `FEEDBACK_DISABLED`
- `FEEDBACK_NOT_FOUND`
- `FEEDBACK_ALREADY_SUBMITTED`
- `FEEDBACK_ORDER_NOT_ELIGIBLE`
- `FEEDBACK_EDIT_WINDOW_EXPIRED`
- `FEEDBACK_RATING_OUT_OF_RANGE`
- `FEEDBACK_RESOLUTION_FORBIDDEN`
- `FEEDBACK_RESOLUTION_ALREADY_CLOSED`

### Performance monitoring

- `METRICS_DISABLED`
- `METRICS_SCRAPE_FORBIDDEN`
- `PERFORMANCE_WINDOW_INVALID`
- `PERFORMANCE_SUMMARY_UNAVAILABLE`
- `PERFORMANCE_QUERY_TIMEOUT`
- `HEALTH_NOT_READY`

### Query contract

- `QUERY_PARAM_UNSUPPORTED`
- `QUERY_SORT_NOT_ALLOWED`
- `QUERY_FILTER_TOO_COMPLEX`
- `QUERY_ENUM_LIST_INVALID`

### Caching

- `CACHE_UNAVAILABLE`
- `CACHE_INVALIDATION_FAILED`
- `CACHE_DESERIALIZATION_FAILED`
- `CACHE_VALUE_TOO_LARGE`

### Audit logging

- `AUDIT_WRITE_FAILED`
- `AUDIT_CONTEXT_MISSING`
- `AUDIT_REDACTION_FAILED`
- `AUDIT_EXPORT_FORBIDDEN`

## 4. Domain-to-HTTP Quick Matrix

| Domain              | Typical HTTP               | Examples                                                                                    |
| ------------------- | -------------------------- | ------------------------------------------------------------------------------------------- |
| Auth and identity   | `401`, `403`, `409`, `422` | `INVALID_CREDENTIALS`, `MFA_REQUIRED`, `SWITCH_USER_FORBIDDEN`                              |
| Rider dispatch      | `409`, `410`, `422`        | `DISPATCH_REQUEST_ALREADY_ACCEPTED`, `DISPATCH_REQUEST_OFFER_EXPIRED`, `RIDER_NOT_ELIGIBLE` |
| Orders and trips    | `409`, `422`               | `INVALID_STATE_TRANSITION`, `TRIP_HAS_ACTIVE_ORDERS`                                        |
| Reports and exports | `400`, `404`, `409`, `422` | `REPORT_WINDOW_INVALID`, `REPORT_JOB_NOT_FOUND`, `EXPORT_LIMIT_EXCEEDED`                    |
| Platform/ops        | `500`, `503`               | `AUDIT_WRITE_FAILED`, `CACHE_UNAVAILABLE`, `DEPENDENCY_UNAVAILABLE`                         |

## 5. Endpoint-to-Error Mapping (Critical)

| Endpoint                                                                                                                                                                                                                                   | Must Handle                                                                                                                                                                                                                                                             |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| All HTTP API routes under `/api/*`                                                                                                                                                                                                         | `API_VERSION_UNSUPPORTED`, `API_VERSION_HEADER_INVALID`, `API_VERSION_REQUIRED`, `API_VERSION_MISMATCH`                                                                                                                                                                 |
| `POST /dispatch-requests/{dispatchRequestId}/accept`                                                                                                                                                                                       | `DISPATCH_REQUEST_ALREADY_ACCEPTED`, `DISPATCH_REQUEST_OFFER_EXPIRED`, `RIDER_NOT_ELIGIBLE`                                                                                                                                                                             |
| `PUT /riders/{id}/update-availability`                                                                                                                                                                                                     | `RIDER_ON_TRIP`, `SHIFT_ENDED_CANNOT_SET_AVAILABLE`, `INVALID_GEOFENCE_COORDINATES`                                                                                                                                                                                     |
| `PATCH /orders/{id}/change-status`                                                                                                                                                                                                         | `INVALID_STATE_TRANSITION`, `RETURN_REASON_REQUIRED`                                                                                                                                                                                                                    |
| `PATCH /orders/{id}/confirm-order-return`                                                                                                                                                                                                  | `ORDER_NOT_RETURNED`, `ORDER_ALREADY_RETURN_CONFIRMED`                                                                                                                                                                                                                  |
| `PATCH /trips/{id}/end`                                                                                                                                                                                                                    | `TRIP_HAS_ACTIVE_ORDERS`, `TRIP_ALREADY_ENDED`                                                                                                                                                                                                                          |
| `POST /stores/adjust-delivery-fees`                                                                                                                                                                                                        | `STORE_IDS_EMPTY`, `PRICE_LIST_NOT_FOUND`, `PRICE_ADJUSTMENT_INVALID_RANGE`                                                                                                                                                                                             |
| `POST /invoices`                                                                                                                                                                                                                           | `INVOICE_ALREADY_EXISTS_FOR_PERIOD`, `ORDER_NOT_DELIVERED`, `ORDER_ALREADY_INVOICED`                                                                                                                                                                                    |
| `POST /invoices/calculate-invoice-orders-fee`                                                                                                                                                                                              | `INVOICE_CALC_INPUT_INVALID`, `PRICE_LIST_NOT_FOUND`                                                                                                                                                                                                                    |
| `GET /riders-report`, `GET /stores-report`, `GET /riders-availability-report`, `GET /riders-report/export`, `GET /stores-report/export`, `GET /riders-availability-report/export`, `POST /reports/jobs`, `GET /reports/jobs/{reportJobId}` | `REPORT_WINDOW_INVALID`, `REPORT_RANGE_TOO_LARGE`, `REPORT_TYPE_UNSUPPORTED`, `REPORT_JOB_NOT_FOUND`, `REPORT_JOB_NOT_READY`, `REPORT_JOB_FAILED`, `REPORT_QUERY_TIMEOUT`, `UNSUPPORTED_EXPORT_FORMAT`, `EXPORT_LIMIT_EXCEEDED`                                         |
| Numeric-heavy mutation/query endpoints (fees, distances, scoring, calculations)                                                                                                                                                            | `NUMERIC_VALUE_NOT_FINITE`, `VALIDATION_ERROR`                                                                                                                                                                                                                          |
| `GET /auth/social/{provider}/start`, `GET /auth/social/{provider}/callback`, `POST /auth/social/{provider}/exchange`                                                                                                                       | `SOCIAL_PROVIDER_NOT_SUPPORTED`, `SOCIAL_TOKEN_INVALID`, `SOCIAL_STATE_INVALID`, `SOCIAL_ACCOUNT_CONFLICT`, `AUTH_SESSION_LIMIT_EXCEEDED`                                                                                                                               |
| `POST /forgot-password`, `POST /auth/verify-reset-token`, `POST /reset-password`, `POST /auth/email-verification/send`, `POST /auth/email-verification/verify`                                                                             | `RESET_TOKEN_NOT_FOUND`, `RESET_TOKEN_EXPIRED`, `RESET_TOKEN_INVALID`, `EMAIL_VERIFICATION_TOKEN_EXPIRED`, `EMAIL_VERIFICATION_TOKEN_INVALID`, `EMAIL_ALREADY_VERIFIED`, `USER_EMAIL_NOT_VERIFIED`                                                                      |
| `POST /mfa/challenge`, `POST /mfa/verify`, `POST /mfa/recovery`, `POST /mfa/enroll/*`, `POST /mfa/disable`                                                                                                                                 | `MFA_REQUIRED`, `MFA_CHALLENGE_EXPIRED`, `MFA_OTP_INVALID`, `MFA_RECOVERY_CODE_INVALID`, `MFA_ALREADY_ENABLED`, `MFA_NOT_ENABLED`                                                                                                                                       |
| `GET /auth/devices`, `DELETE /auth/devices/{authSessionId}`, `POST /auth/devices/revoke-others`                                                                                                                                            | `AUTH_SESSION_NOT_FOUND`, `AUTH_SESSION_ALREADY_REVOKED`, `AUTH_SESSION_REVOKE_FORBIDDEN`, `AUTH_SESSION_LIMIT_EXCEEDED`                                                                                                                                                |
| `POST /auth/switch-user`                                                                                                                                                                                                                   | `SWITCH_USER_FORBIDDEN`, `SWITCH_USER_TARGET_NOT_FOUND`, `SWITCH_USER_REASON_REQUIRED`, `AUTH_SESSION_LIMIT_EXCEEDED`                                                                                                                                                   |
| `GET /loyalty/account`, `GET /loyalty/ledger`, `GET /loyalty/rewards`, `POST /loyalty/rewards/{rewardId}/redeem`, `POST /loyalty/adjust`                                                                                                   | `LOYALTY_DISABLED`, `LOYALTY_ACCOUNT_NOT_FOUND`, `LOYALTY_REWARD_NOT_FOUND`, `LOYALTY_REWARD_INACTIVE`, `LOYALTY_POINTS_INSUFFICIENT`, `LOYALTY_REDEEM_LIMIT_REACHED`, `LOYALTY_ADJUSTMENT_INVALID`, `LOYALTY_IDEMPOTENCY_CONFLICT`, `LOYALTY_NEGATIVE_BALANCE_BLOCKED` |
| `POST /orders/{orderId}/feedback`, `GET /orders/{orderId}/feedback`, `GET /feedback/mine`, `PATCH /feedback/{feedbackId}`, `GET /feedback`, `POST /feedback/{feedbackId}/resolve`                                                          | `FEEDBACK_DISABLED`, `FEEDBACK_NOT_FOUND`, `FEEDBACK_ALREADY_SUBMITTED`, `FEEDBACK_ORDER_NOT_ELIGIBLE`, `FEEDBACK_EDIT_WINDOW_EXPIRED`, `FEEDBACK_RATING_OUT_OF_RANGE`, `FEEDBACK_RESOLUTION_FORBIDDEN`, `FEEDBACK_RESOLUTION_ALREADY_CLOSED`                           |
| `GET /metrics`, `GET /monitoring/performance/summary`, `GET /monitoring/performance/endpoints`, `GET /monitoring/performance/queues`, `GET /monitoring/performance/cache`                                                                  | `METRICS_DISABLED`, `METRICS_SCRAPE_FORBIDDEN`, `PERFORMANCE_WINDOW_INVALID`, `PERFORMANCE_SUMMARY_UNAVAILABLE`, `PERFORMANCE_QUERY_TIMEOUT`                                                                                                                            |
| `GET /health`, `GET /ready`                                                                                                                                                                                                                | `HEALTH_NOT_READY`, `DEPENDENCY_UNAVAILABLE`                                                                                                                                                                                                                            |
| Cached analytics/report/read endpoints                                                                                                                                                                                                     | `CACHE_UNAVAILABLE`, `CACHE_INVALIDATION_FAILED`, `CACHE_DESERIALIZATION_FAILED`, `CACHE_VALUE_TOO_LARGE`                                                                                                                                                               |
| Strict query endpoints (admin/reporting/export)                                                                                                                                                                                            | `QUERY_PARAM_UNSUPPORTED`, `QUERY_SORT_NOT_ALLOWED`, `QUERY_FILTER_TOO_COMPLEX`, `QUERY_ENUM_LIST_INVALID`                                                                                                                                                              |
| Closed-state protected mutation endpoints                                                                                                                                                                                                  | `RESOURCE_ALREADY_CLOSED`, `INVALID_STATE_TRANSITION`                                                                                                                                                                                                                   |
| Critical mutation endpoints (strict audit mode)                                                                                                                                                                                            | `AUDIT_WRITE_FAILED`, `AUDIT_CONTEXT_MISSING`                                                                                                                                                                                                                           |

## 6. Logging Requirements per Error

1. Include request id and user id (if authenticated).
2. Include endpoint and method.
3. Include machine code.
4. Exclude sensitive payload fields (passwords/tokens).

## 7. Test Checklist

1. Contract tests assert expected `code` and HTTP status for each critical endpoint family.
2. State-machine tests verify invalid transitions produce domain-specific codes.
3. Concurrency tests assert deterministic conflict codes under racing requests.
4. Versioning tests assert `API_VERSION_*` errors for header/path mismatch scenarios.
5. Security tests verify no sensitive fields are leaked in error payloads.
