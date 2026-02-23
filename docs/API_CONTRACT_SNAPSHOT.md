# API Contract Snapshot

This is the pre-implementation contract snapshot to preserve behavior while building Node services.

Versioning:

- All HTTP endpoints are versioned under `/api/v1/`.
- Header versioning is supported via `X-API-Version` (expected value: `v1`).
- If header and path versions are both provided, they must match.

Export format contract:

- Export endpoints accept `?format=json|csv|xlsx`.

Localization contract:

- Localized message/report text should honor `Accept-Language` (`en`, `ar`) with fallback to `en`.

Input validation contract:

- Any `mobileNo` field must be normalized and validated as E.164 (`^\+[1-9][0-9]{7,14}$`).

Query parsing and normalization contract:

- Shared parser must normalize `page`, `pageSize`, `simple`, date range filters, status lists, and sort clauses before service execution.
- Repeated and comma-delimited list inputs must be normalized to one deterministic array representation.
- Unknown query keys must be rejected (strict mode) for protected/admin endpoints.

Caching contract:

- Read-heavy endpoints may be served from Redis cache, but responses must remain contract-identical to DB path.
- Write endpoints that affect cached reads must trigger deterministic invalidation.

## 1. Auth and Users

- Auth:
  - `POST /api/v1/login/`
  - `POST /api/v1/token/refresh/`
  - `POST /api/v1/forgot-password/`
  - `POST /api/v1/reset-password/`
  - `POST /api/v1/auth/verify-reset-token/`
  - `POST /api/v1/auth/email-verification/send/`
  - `POST /api/v1/auth/email-verification/verify/`
  - `GET /api/v1/auth/social/{provider}/start/` (`provider=google|facebook|github`)
  - `GET /api/v1/auth/social/{provider}/callback/` (`provider=google|facebook|github`)
  - `POST /api/v1/auth/social/{provider}/exchange/` (`provider=google|facebook|github`)
  - `POST /api/v1/mfa/challenge/`
  - `POST /api/v1/mfa/verify/`
  - `POST /api/v1/mfa/recovery/`
  - `POST /api/v1/mfa/enroll/start/`
  - `POST /api/v1/mfa/enroll/verify/`
  - `POST /api/v1/mfa/disable/`
  - `POST /api/v1/mfa/recovery-codes/rotate/`
  - `GET /api/v1/auth/devices/`
  - `DELETE /api/v1/auth/devices/{authSessionId}/`
  - `POST /api/v1/auth/devices/revoke-others/`
  - `POST /api/v1/auth/switch-user/` (`SUPER_ADMIN` only)
  - Social login and password login may return `{ requiresMfa, mfaToken, mfaMethods }` instead of app JWT when MFA is required.
  - Successful auth responses should include `authSessionId` for current session/device tracking.
  - `switch-user` issues impersonation-scoped tokens and must include actor/target context in audit logs.
- Users:
  - `/api/v1/users/`
  - `/api/v1/operators/`
  - `/api/v1/hub-managers/`
  - `/api/v1/store-users/`
  - `/api/v1/brand-users/`
  - `/api/v1/riders/`
  - `/api/v1/riders-shifts/`
  - `/api/v1/permissions/`

Auth recovery and verification behavior:

- `forgot-password` issues one-time reset token with TTL from config and no user-enumeration leaks.
- `verify-reset-token` validates token state before reset submit screens.
- `reset-password` invalidates active reset tokens and rotates auth sessions per policy.
- `email-verification/send` is idempotent by cooldown policy.
- `email-verification/verify` transitions account to verified and must be idempotent.

Rider-specific actions:

- `GET /api/v1/riders/{id}/get-hub-geofence/`
- `PUT /api/v1/riders/{id}/clear-device-id/`
- `PUT /api/v1/riders/{id}/update-availability/?manual=true|false`
- `GET /api/v1/riders/{id}/get-active-request/`
- `GET /api/v1/riders/{id}/get-previous-trips/`
- `GET /api/v1/riders/{id}/orders-statistics/`
- `GET /api/v1/riders/no-hub-assigned/`
- `PATCH /api/v1/riders/{id}/extend-shift/`
- `POST /api/v1/riders/{id}/end-shift/`

## 2. Hubs, Zones, Stores, Prices

- Hubs/Zones:
  - `/api/v1/hubs/`, `/api/v1/zones/`, `/api/v1/areas/`, `/api/v1/cities/`
- Hub actions:
  - `GET /api/v1/hubs/{id}/served-zones/`
  - `POST /api/v1/hubs/{id}/add-rider/`
  - `POST /api/v1/hubs/{id}/remove-rider/`
  - `GET /api/v1/hubs/{id}/analytics/`
  - `GET /api/v1/hubs/{id}/get-riders/`
  - `GET /api/v1/hubs/{id}/get-stores/`

- Stores/Brands:
  - `/api/v1/stores/`, `/api/v1/brands/`
- Store actions:
  - `GET /api/v1/stores/{id}/zones-prices/`
  - `POST /api/v1/stores/adjust-delivery-fees/`
  - `GET /api/v1/stores/{id}/analytics/`

- Prices/Templates:
  - `/api/v1/prices/`, `/api/v1/price-list-zone-fees/`
  - `/api/v1/hub-templates/`, `/api/v1/template-zones-fees/`

## 3. Orders, Requests, Trips

- Orders:
  - `/api/v1/orders/`
  - `GET /api/v1/orders/completed/`
  - `PATCH /api/v1/orders/{id}/change-status/`
  - `GET /api/v1/orders/rider-reason-choices/`
  - `PATCH /api/v1/orders/{id}/confirm-order-return/`
  - `GET /api/v1/orders/{id}/logs/`
  - `GET /api/v1/orders/{id}/route/`

- Reasons:
  - `/api/v1/rider-reasons/`
  - `/api/v1/store-reasons/`

- Dispatch requests:
  - `/api/v1/dispatch-requests/`
  - `GET /api/v1/dispatch-requests/get-pending-orders/`
  - `POST /api/v1/dispatch-requests/{dispatchRequestId}/accept/`

- Trips:
  - `/api/v1/trips/`
  - `GET /api/v1/trips/{id}/get-completed-orders/`
  - `PATCH /api/v1/trips/{id}/end/`
  - `PATCH /api/v1/trips/{id}/reassign-orders/`
  - `GET /api/v1/trips/{id}/route/`
  - `GET /api/v1/trips/{id}/orders/`

## 4. Invoices and Reports

- Invoices:
  - `/api/v1/invoices/`
  - `/api/v1/invoice-details/`
  - `POST /api/v1/invoices/calculate-invoice-orders-fee/`
  - `POST /api/v1/invoices/{id}/submit-invoice/`
  - `GET /api/v1/invoices/{id}/export-invoice-orders/`

- Reports:
  - `GET /api/v1/riders-report/`
  - `GET /api/v1/stores-report/`
  - `GET /api/v1/riders-availability-report/`
  - `GET /api/v1/riders-report/export?format=json|csv|xlsx`
  - `GET /api/v1/stores-report/export?format=json|csv|xlsx`
  - `GET /api/v1/riders-availability-report/export?format=json|csv|xlsx`
  - `POST /api/v1/reports/jobs/`
  - `GET /api/v1/reports/jobs/{reportJobId}/`

## 5. Loyalty

- `GET /api/v1/loyalty/account/`
- `GET /api/v1/loyalty/ledger/`
- `GET /api/v1/loyalty/rewards/`
- `POST /api/v1/loyalty/rewards/{rewardId}/redeem/`
- `POST /api/v1/loyalty/adjust/`

## 6. Customer Feedback

- `POST /api/v1/orders/{orderId}/feedback/`
- `GET /api/v1/orders/{orderId}/feedback/`
- `GET /api/v1/feedback/mine/`
- `PATCH /api/v1/feedback/{feedbackId}/`
- `GET /api/v1/feedback/` (super_admin/admin/operator)
- `POST /api/v1/feedback/{feedbackId}/resolve/` (super_admin/admin/operator)

## 7. Audit and Operational Visibility (Node)

- Audit logs:
  - `GET /api/v1/audit-logs/`
  - `GET /api/v1/audit-logs/{id}/`
  - `GET /api/v1/audit-logs/export?format=json|csv|xlsx`

Notes:

- Super-admin/admin/operator access only (see RBAC).
- Export respects `format=json|csv|xlsx`.
- Sensitive fields must be redacted.

## 8. Performance Monitoring

- `GET /api/v1/metrics/` (infra scrape endpoint)
- `GET /api/v1/monitoring/performance/summary/`
- `GET /api/v1/monitoring/performance/endpoints/`
- `GET /api/v1/monitoring/performance/queues/`
- `GET /api/v1/monitoring/performance/cache/`
- `GET /health` (liveness)
- `GET /ready` (readiness)

Notes:

- `/metrics` must be protected by infrastructure/network policy.
- optional scrape header: `X-Metrics-Token`.
- summary endpoints are restricted to privileged roles.
- `/health` returns process-level liveness only; `/ready` includes dependency readiness and returns `503` when not ready.

## 9. Realtime Contracts

- `ws/orders-statistics`: dashboard stats updates
- `ws/trips/{id}`: trip location stream

## 10. High-Risk Contract Decisions to Lock

1. Endpoint naming conflicts between collection and current backend.
2. Header/path version precedence and strict-mode policy (`X-API-Version` required vs optional fallback).
3. `register-device` replacement approach (socket presence/session).
4. Status transition guards for `order`, `dispatchRequest`, `trip`.
5. Idempotency behavior for dispatch request creation and acceptance.
6. Filter/query parameter compatibility (`simple=true`, date filters, status lists).
7. Social account linking policy (verified email auto-link vs explicit linking).
8. MFA rollout policy (optional vs required by role/user scope).
9. Device session policy (max active sessions, self-revoke behavior, revoke-others semantics).
10. Cache TTL and invalidation policy by namespace (`analytics`, `lookup`, `reports`).
11. Loyalty accrual/redeem policy (earn source events, rounding, expiry, idempotency).
12. Feedback policy (eligible order status, edit window, low-rating escalation threshold, moderation SLA).
13. Performance monitoring policy (metric label cardinality, retention, and alert thresholds by environment).
14. Reporting policy (aggregation formulas, max date window, async export retention and status lifecycle).
15. `SUPER_ADMIN` impersonation policy (`switch-user`) including allowed targets, session tagging, and mandatory audit reason.
16. Password recovery and email verification lifecycle (TTL, resend cooldown, idempotency, and revoke semantics).
17. Authorization enforcement order (authn, role check, object scope, permission key, business guard, mutation).
18. Strict query parsing policy (unknown keys, list normalization, sort allowlist, and max filter fan-out).
19. Health endpoint contract (`/health` vs `/ready`) and dependency degradation semantics.
