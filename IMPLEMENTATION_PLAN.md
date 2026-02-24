# NextRoute Business Logic Blueprint

## 1) Scope and source baseline

This plan is based on business logic extracted from the existing backend and Postman contracts.
Target: implement the same behavior in Node.js + TypeScript.
Non-goal: rebuilding or depending on the previous framework stack.
State transition source of truth: `docs/domain/STATE_MACHINES.md`.

## 2) Extracted system data (needed for implementation)

### 2.1 Reference business capabilities (for parity)

- Relational data with geospatial queries (PostgreSQL + PostGIS capability)
- Redis-backed queue and cache capability
- Realtime websocket updates
- JWT-based auth sessions
- File upload and media handling
- Multi-format export reporting (`json`, `csv`, `xlsx`)
- Cross-cutting audit logging for API/worker/system actions
- Performance testing profiles and release gate enforcement (smoke/baseline/stress/spike/soak)
- DevOps automation (Docker/Compose, reverse proxy/process manager, CI/CD workflows)
- Backup and recovery readiness (DB/Redis/files backups, restore drill policy, retention enforcement)
- Queue runtime mode controls (Redis mode with deterministic inline fallback policy)
- Build metadata propagation in response headers for rollback/incident traceability
- Locale resolution layering with profile preference fallback for localized responses/notifications
- Optional audit cold-archive mirror for long-range forensic retention

### 2.1.1 Node build toolchain and packages (actual implementation)

Use these for the Node app build:

- Runtime and API:
  - `node` (LTS), `typescript`, `ts-node` or `tsx`
  - `express`, `cors`, `helmet`, `compression`
  - `dotenv-flow` (stage-aware env file loading: `development|test|staging|production`)
- Validation and contracts:
  - `zod`
  - `zod-to-openapi` (or `@asteasolutions/zod-to-openapi`)
- Auth and security:
  - `jsonwebtoken` or `jose`
  - `bcrypt` or `bcryptjs`
  - `openid-client` (OAuth/OIDC providers)
  - `otplib` (TOTP verification)
  - `qrcode` (enrollment QR generation)
  - `ua-parser-js` (device and platform parsing from user-agent)
  - `express-rate-limit`
- Database and data access:
  - `prisma`, `@prisma/client`
  - `pg` (for direct SQL where PostGIS functions are needed)
- Queue, cache, and jobs:
  - `bullmq`
  - `ioredis`
- Realtime:
  - `socket.io`
- File storage and upload:
  - `multer`
  - `sharp` (optional image resize/compression)
  - `fs-extra` (safe filesystem operations)
  - `uuid` (stable unique filenames)
- Observability:
  - `pino`, `pino-http`
  - `prom-client`
  - `pm2` (runtime process manager in production containers/hosts)
- Testing:
  - `vitest`
  - `supertest`
  - `testcontainers` (integration tests with Postgres/Redis)
- Quality and DX:
  - `eslint`, `@typescript-eslint/*`, `prettier`
  - `husky`, `lint-staged`

Notes:

- Uploads are stored on the app server filesystem (no AWS/S3 dependency).
- Rider notifications are delivered via Socket.IO events (no Firebase/FCM dependency).

### 2.2 Core modules and real endpoints

All below are under `/api/v1/` unless stated otherwise.

1. Auth and users
   - `/login/`, `/token/refresh/`
   - `/forgot-password/`, `/reset-password/`
   - `/auth/verify-reset-token/`
   - `/auth/email-verification/send/`, `/auth/email-verification/verify/`
   - `/auth/social/{provider}/start`, `/auth/social/{provider}/callback`, `/auth/social/{provider}/exchange`
   - `/mfa/challenge`, `/mfa/verify`, `/mfa/recovery`, `/mfa/enroll/start`, `/mfa/enroll/verify`, `/mfa/disable`, `/mfa/recovery-codes/rotate`
   - `/auth/devices/`, `/auth/devices/{authSessionId}`, `/auth/devices/revoke-others`
   - `/auth/switch-user/` (`SUPER_ADMIN` only)
   - ViewSets: `/users/`, `/operators/`, `/hub-managers/`, `/store-users/`, `/brand-users/`, `/riders/`, `/riders-shifts/`, `/permissions/`
   - Rider actions: `get-hub-geofence`, `clear-device-id`, `update-availability`, `register-device`, `get-active-request`, `get-previous-trips`, `orders-statistics`, `no-hub-assigned`, `extend-shift`, `end-shift`
   - User action: `reset-password`
   - Permissions action: `current-user-permissions`

2. Network and geography
   - `/hubs/`, `/zones/`, `/areas/`, `/cities/`
   - Hub actions: `served-zones`, `add-rider`, `remove-rider`, `analytics`, `get-riders`, `get-stores`

3. Commercial setup
   - `/brands/`, `/stores/`
   - Store actions: `zones-prices`, `adjust-delivery-fees`, `analytics`
   - `/prices/`, `/price-list-zone-fees/`, `/hub-templates/`, `/template-zones-fees/`
   - Price actions: `add-zone-fee`, `assign-hub-template`

4. Operations
   - `/orders/`, `/orders/completed/`, `/rider-reasons/`, `/store-reasons/`
   - Order actions: `change-status`, `rider-reason-choices`, `confirm-order-return`, `logs`, `route`
   - `/requests/`, `/trips/`
   - Request actions: `get-pending-orders`, `accept`
   - Trip actions: `get-completed-orders`, `end`, `reassign-orders`, `route`, `orders`

5. Finance and reports
   - `/invoices/`, `/invoice-details/`
   - Invoice actions: `calculate-invoice-orders-fee`, `submit-invoice`, `export-invoice-orders`
   - `/riders-report/`, `/stores-report/`, `/riders-availability-report/`
   - Report actions: `export` with `format=json|csv|xlsx`
   - Reporting jobs:
     - `POST /reports/jobs/`
     - `GET /reports/jobs/{reportJobId}/`
   - Loyalty:
     - `/loyalty/account/`, `/loyalty/ledger/`, `/loyalty/rewards/`
     - `POST /loyalty/rewards/{rewardId}/redeem/`
     - `POST /loyalty/adjust/`
   - Feedback:
     - `POST /orders/{orderId}/feedback/`
     - `GET /orders/{orderId}/feedback/`
     - `GET /feedback/mine/`
     - `PATCH /feedback/{feedbackId}/`
     - `GET /feedback/` (admin/operator)
     - `POST /feedback/{feedbackId}/resolve/` (admin/operator)
   - Performance monitoring:
   - `GET /metrics/`
   - `GET /health`, `GET /ready`
   - `GET /monitoring/performance/summary/`
     - `GET /monitoring/performance/endpoints/`
     - `GET /monitoring/performance/queues/`
     - `GET /monitoring/performance/cache/`

6. WebSocket contracts
   - `/ws/orders-statistics/`
   - `/ws/trips/<id>/`

### 2.3 Entity model map (actual domain objects)

1. Identity and role model
   - `User` roles: `SUPER_ADMIN`, `ADMIN`, `OPERATOR`, `HUB_MANAGER`, `RIDER`, `STORE_USER`, `BRAND_USER`
   - `AuthSession`: user logged-device/session timeline with revoke support
   - Profiles: `HubManagerProfile`, `StoreUserProfile`, `BrandUserProfile`, `RiderProfile`
   - Permissions strategy: role-based and action-based endpoint permissions

2. Rider queue and shift model
   - `RiderProfile`: `hub`, `isAvailable`, `onTrip`, `turn`, `availableAt`, `deviceId`, `rate`
   - `RiderShift`: `startTime`, `endTime`, `overtime`, `breakTime`, `hasEnded`, `taskId`, `taskCountdown`
   - `RiderAvailabilityLog`: start/end intervals for unavailability reporting

3. Geo and network model
   - `City`, `Area`, `Zone`
   - `Hub`: Point location, radius, home zone, served zones
   - `Store`: hub + brand + Point location + min monthly target
   - `Brand`: max orders per trip, receipt requirement

4. Pricing model
   - `PriceList` one-to-one with `Store`
   - `PriceListZoneFee` unique on `(priceList, zone)`
   - `HubTemplate` one-to-one with `Hub`
   - `ZoneFeeTemplateDetail` unique on `(template, zone)`

5. Operations model
   - `Order` statuses: `pending`, `picked`, `onTheWay`, `delivered`, `returned`
   - `OrderLog` stores status changes and return reasons
   - `Request` statuses: `pending`, `accepted`, `expired`
   - `RequestLog` responses: `accepted`, `rejected`
   - `Trip` statuses: `started`, `onTheWay`, `ended`
   - `TripLocation` stores route points with optional order reference
   - `AuditLog` stores append-only action trail with source (`api|worker|system`) and context ids

6. Finance model
   - `Invoice` with store/month/year uniqueness behavior (enforced in serializer)
   - `InvoiceDetails` one-to-one with Invoice and many-to-many orders

7. Loyalty model
   - `LoyaltyAccount` one-to-one with user (`pointsBalance`, lifetime totals, `tier`)
   - `LoyaltyLedger` immutable points movements (`earn`, `redeem`, `adjust`, `expire`)
   - `LoyaltyReward` catalog with `pointsCost`, active window
   - `LoyaltyRedemption` reward redemption records per user

8. Customer feedback model
   - `CustomerFeedback` (`orderId`, `userId`, `rating`, `comment`, `category`, `status`)
   - unique one feedback per `(orderId, userId)`
   - `CustomerFeedbackResolution` for moderation decisions and notes

9. Performance monitoring model
   - Prometheus metric families for API/queue/cache/db/socket
   - optional performance snapshot aggregate model for dashboards
   - trace context propagation (`requestId`, `correlationId`, `traceId`)

10. Reporting model
    - `ReportExportJob` (`reportType`, `format`, `status`, `filters`, `filePath`, `expiresAt`)
    - deterministic job lifecycle (`queued`, `processing`, `ready`, `failed`, `expired`)

### 2.4 Business rules extracted from code

1. Assignment queue behavior
   - Rider selection uses same hub and availability flags.
   - Riders are ordered by `turn`.
   - Dispatch loop notifies rider, waits ~30 seconds, then logs accepted/rejected.
   - Request acceptance assigns rider to trip and trip orders, and updates rider queue flags.

2. Availability behavior
   - Manual update toggles queue membership.
   - Location-based update compares rider Point against hub radius.
   - Shift end auto-task marks rider unavailable and ends open availability log.

3. Order behavior
   - Return status requires rider reason.
   - Return confirmation by store creates additional `OrderLog`.
   - Rider updating order may require receipt depending on brand settings.

4. Invoice behavior
   - Only delivered and non-invoiced orders allowed.
   - Monthly uniqueness per store.
   - Fee calculation includes fulfilled fees plus penalty for unfulfilled minimum monthly orders.

5. Caching and analytics behavior
   - Hub/store analytics endpoints use Redis cache.
   - Signals clear cache on order/trip/store/rider mutations.

6. Audit behavior
   - Critical mutations require immutable audit records with actor and correlation context.
   - Worker/system actions must be audited with job/task metadata.
   - Audit payloads must redact secrets and sensitive tokens.

7. Logged device/session behavior
   - Every successful auth flow creates `authSessionId` bound to refresh-token lifecycle.
   - Users can list and revoke own sessions (`auth/devices` endpoints).
   - Revoked sessions cannot refresh and cannot establish new authenticated socket sessions.

8. Loyalty behavior
   - Earn points on configured source events (for example delivered orders) with deterministic rounding policy.
   - Redeem flow must prevent negative balances and write immutable ledger entries.
   - Admin adjustments require reason, max absolute bounds, and idempotency guard.
   - Expiry job writes explicit `expire` ledger entries and audit trail.

9. Customer feedback behavior
   - Feedback submit allowed only for eligible order states and owner scope.
   - Rating bounds and comment length are validated centrally.
   - Edit is allowed only inside configured window.
   - Low ratings trigger escalation queue workflow.
   - Resolve flow requires privileged role and immutable moderation audit trail.

10. Reporting behavior
    - report queries enforce bounded windows and strict scope filters.
    - aggregation logic must stay deterministic for parity checks.
    - async export jobs transition through strict status workflow and retention policy.

11. Performance monitoring behavior
    - Request middleware records counters and latency histograms for all HTTP routes.
    - Queue/cache/db/socket services emit bounded-cardinality metrics.
    - `/metrics` is protected by network/token policy and never leaks sensitive labels.
    - summary endpoints enforce role-based access and bounded query windows.

### 2.5 Filter and query contract (important parity)

Key filters used in existing APIs:

- Orders: `status`, `store`, `rider`, `orderNo`, `hub`, `fromDate`, `toDate`
- Riders: `onTrip`, `isAvailable`, `hub`, `mobileNumber`, `name`, `hrCode`
- Rider shifts: `riderId`, `fromDate`, `toDate`
- Stores: `hub`, `brand`, `storeId`
- Prices: `store`
- Invoices: `storeId`, `storeName`, `brandId`, `hub`, `fromDate`, `toDate`, `year`, `month`
- Reports: rider/store/date filters

Pagination contract:

- default page model includes `count`, `pageSize`, `currentPage`, `results`
- `simple=true` disables pagination in many endpoints
- shared query parser must normalize list/date/sort filters and reject unknown keys on strict/admin endpoints

### 2.6 Critical payload contracts to keep

1. Request dispatch
   - `POST /requests/` expects `store` and `orders[]` and auto-creates a linked trip.
   - `POST /requests/{id}/accept/` uses authenticated rider as acceptor.

2. Rider availability and shift
   - `PUT /riders/{id}/update-availability/?manual=true|false`
   - Manual flow toggles queue membership.
   - Location flow expects `latitude` and `longitude`.
   - `PATCH /riders/{id}/extend-shift/` expects `extendTime` in `HH:MM:SS`.

3. Order lifecycle
   - `PATCH /orders/{id}/change-status/` expects `status` and optional `reason`.
   - Returned status requires a rider reason.
   - `PATCH /orders/{id}/confirm-order-return/` expects either `notes` or store `reason`.

4. Delivery fee adjustment
   - `POST /stores/adjust-delivery-fees` expects `storeIds[]`, `value`, `valueType`.
   - `valueType` choices are `percentage` or `amount`.

5. Invoice
   - `POST /invoices/` expects nested `invoiceDetails.orders[]` plus `store`, `month`, `year`.
   - `POST /invoices/calculate-invoice-orders-fee/` expects `storeId`, `orderIds[]`.

6. Realtime payloads
   - Order stats socket broadcasts aggregated dashboard payloads to `ordersUpdates` group.
   - Trip socket receives `{ "type": "sendLocation", "data": { "latitude", "longitude", "orderId" } }`.

7. API versioning
   - HTTP APIs are served under `/api/v1` with header version negotiation via `X-API-Version`.

8. Localization contract
   - `Accept-Language` is supported (`en`, `ar`) with fallback to `en`.

9. Export contract
   - Report and invoice exports support `format=json|csv|xlsx`.

10. OAuth/social auth contract
    - Providers: `google`, `facebook`, `github`.
    - Flows: redirect start/callback and provider-token exchange.

11. MFA contract
    - Login may require second factor (`requiresMfa=true`) before token issuance.
    - MFA verify supports OTP and recovery code fallback.
    - Enrollment flow supports TOTP secret provisioning + verification.

12. Logged device tracking contract
    - Successful auth response includes `authSessionId`.
    - `GET /auth/devices` returns current and historical sessions for current user.
    - `DELETE /auth/devices/{authSessionId}` revokes one session.
    - `POST /auth/devices/revoke-others` revokes all except current session.

13. Loyalty contract
    - `GET /loyalty/account`, `GET /loyalty/ledger`, `GET /loyalty/rewards`.
    - `POST /loyalty/rewards/{rewardId}/redeem` supports idempotency and balance guards.
    - `POST /loyalty/adjust` is admin/operator-only and fully audited.

14. Feedback contract
    - `POST /orders/{orderId}/feedback` and `GET /orders/{orderId}/feedback`.
    - `GET /feedback/mine` and `PATCH /feedback/{feedbackId}` for self-service.
    - `GET /feedback` and `POST /feedback/{feedbackId}/resolve` for moderation roles.

15. Performance monitoring contract
    - `GET /metrics` for scrape integrations.
    - `GET /monitoring/performance/summary|endpoints|queues|cache` for privileged operational views.

16. Reporting contract
    - `GET /riders-report`, `GET /stores-report`, `GET /riders-availability-report`.
    - `GET /riders-report/export|stores-report/export|riders-availability-report/export`.
    - `POST /reports/jobs` and `GET /reports/jobs/{reportJobId}` for async exports.

### 2.7 Full feature coverage checklist

Feature groups this implementation plan must cover end-to-end:

1. Core domains
   - auth/users/roles/permissions
   - hubs/zones/stores/brands/pricing
   - orders/requests/trips
   - invoices/reports
   - loyalty
   - feedback
   - performance monitoring
   - performance testing

2. Cross-cutting behavior
   - rider queue + shift scheduling
   - state machines (`order`, `request`, `trip`, availability, auth session, MFA, switch-user, reporting jobs) from `docs/domain/STATE_MACHINES.md`
   - object-level RBAC scope rules
   - standardized error catalog
   - unified audit logging (`api`, `worker`, `system`)
   - auth session/device tracking and revoke controls

3. Platform contracts
   - API versioning (`/api/v1` + `X-API-Version`)
   - localization/i18n (`en`, `ar`)
   - multi-format export (`json`, `csv`, `xlsx`)
   - caching contract (namespace keying, TTL, invalidation)
   - event contracts (queue + socket payload schemas)
   - audit event/action naming and retention policy
   - performance monitoring contract (metrics, trace propagation, dashboard queries)
   - performance testing contract (workload profiles, threshold gates, and run artifacts)
   - reporting contract (filter windows, async export jobs, retention)
   - backup and recovery contract (RPO/RTO targets, backup cadence, restore drill evidence)

4. Operations and reliability
   - schema constraints and indexes
   - concurrency controls and locking
   - test strategy (unit/integration/contract/realtime/load)
   - SLO/capacity targets and deployment runbook
   - DevOps baseline (Docker/Compose, Nginx reverse proxy, PM2 runtime, GitHub Actions CI/CD)
   - backup/recovery baseline (RPO/RTO targets, scheduled backups, restore drills, off-site retention)
   - SSL/TLS baseline (HTTPS redirect, certificate lifecycle, renewal monitoring)

## 3) Contract gaps to resolve before Node implementation

These need explicit decisions to avoid Node implementation drift:

1. Endpoint naming mismatches between Postman and current backend API
   - Example: Postman has `riders-shifts/:id/extend/` while backend exposes rider action `riders/:id/extend-shift/`.

2. Field mismatches
   - Postman bodies include `commissionFees` in pricing payloads, but current pricing model stores only `deliveryFees`.

3. Known source inconsistencies
   - `TripLocation` consumer references `order.routeExists` while order model uses `hasRoute`.
   - Some HubManager references use singular `hub` while model holds `hubs` many-to-many.

4. Testing gap
   - Most app test files are placeholders; parity must be validated by new contract tests.

5. Notification contract change (intentional)
   - Legacy `register-device` (FCM token based) will be replaced in Node by authenticated socket presence plus `auth/devices` session tracking.

## 4) Refined Node implementation plan (informative by phase)

All phases below are Node-only implementation phases.
No coding tasks are included for the previous backend framework.

### Phase 0 - Contract freeze and Node blueprint

- Goal: freeze API, data, and behavior contracts from current backend + Postman for Node implementation.
- Implement: produce endpoint parity sheet, enum map, query param map, payload schemas, API versioning (`/api/v1` + header negotiation), localization contract (`Accept-Language`), export contract (`format=json|csv|xlsx`).
- Deliverables: `OPENAPI_DRAFT.yaml`, `PARITY_MATRIX.md`, `IMPLEMENTATION_DECISIONS.md`.
- Exit criteria: no unresolved route/field/status conflicts.

### Phase 1 - Node platform foundation

- Goal: bootstrap reliable Express + TypeScript platform with infra parity.
- Implement: project scaffolding, config loader, logger, error middleware, health checks, Redis/Postgres wiring, schema migrations, PostGIS enablement, versioned router mount (`/api/v1`), request version resolver (`X-API-Version` + path reconciliation), i18n middleware bootstrap, request context middleware (`requestId`, `correlationId`), base audit log table/indexes, API cache service (key builder + TTL policy + direct post-commit invalidation), base metrics registry/middleware setup, `dotenv-flow` stage-aware env loader (`.env*` precedence), Dockerfile + Docker Compose baseline, Nginx reverse proxy config, PM2 ecosystem config, SSL/TLS proxy configuration baseline, and initial GitHub Actions CI workflow.
- Deliverables: runnable API skeleton, local docker stack, and CI-ready pipeline templates.
- Exit criteria: `GET /health` ok, DB/Redis connectivity tests passing, and baseline audit write integration test green.

### Phase 2 - Auth, users, roles, permissions

- Goal: implement identity domain and permission model in Node first.
- Implement: JWT login/refresh, forgot-password/reset-password, social OAuth (Google/Facebook/GitHub) start/callback/exchange flows, MFA challenge/verify/recovery/enroll/disable flows, logged-device tracking (`auth/devices` list/revoke/revoke-others), `SUPER_ADMIN` impersonation flow (`auth/switch-user`) with mandatory reason and audit context, user CRUD by role, profile tables, reset-password, permission list/update/current-user-permissions, role guards, strict `mobileNo` normalization/validation (E.164), and auth/permission audit events.
- Deliverables: auth module + RBAC middleware + permission seeding.
- Exit criteria: all users endpoints and role checks match current behavior.

### Phase 3 - Geography, hubs, stores, brands, pricing

- Goal: implement all master data dependencies for order flow in Node.
- Implement: cities/areas/zones/hubs/stores/brands/pricelists/templates; Point and radius validation; add/remove rider from hub; analytics endpoints with Redis caching; fee adjustment endpoint with related cache invalidation.
- Deliverables: complete master-data API and seed scripts.
- Exit criteria: parity for hub/store/pricing endpoints and filters.

### Phase 4 - Rider operations and shift engine

- Goal: implement rider device, queue, and shift lifecycle in Node.
- Implement: update-availability (manual + geofence), register/clear device, active request endpoint, previous trips endpoint, shift create/extend/end, overtime scheduling with BullMQ, availability logs, and worker/system audit entries for shift tasks.
- Deliverables: rider queue module and shift worker.
- Exit criteria: deterministic `turn` queue behavior under concurrent requests.

### Phase 5 - Orders lifecycle and audit logs

- Goal: implement order state machine and return confirmation flow in Node.
- Implement: order CRUD + filters, status transitions, rider/store reasons, confirm-order-return logic, order logs, receipt upload handling, route history endpoint, and strict audit writes for critical order mutations (all transition guards aligned with `docs/domain/STATE_MACHINES.md`).
- Deliverables: order service with transition guards and audit tables.
- Exit criteria: status transition matrix and log generation verified by tests.

### Phase 6 - Requests dispatch and trips orchestration

- Goal: implement core dispatch workflow in Node.
- Implement: request create -> trip create, pending orders endpoint excluding unexpired requested orders, notify-riders worker using queue turns, accept with atomic lock, trip end and reassignment flows, and worker audit for offer/timeout/accept/reassign decisions, all aligned with request/trip machine rules in `docs/domain/STATE_MACHINES.md`.
- Deliverables: dispatch workers + trip orchestration APIs.
- Exit criteria: no double-accept and no orphan trip/request states in load tests.

### Phase 7 - Realtime updates via sockets

- Goal: match channels/websocket behavior and move notifications to socket events.
- Implement: Socket.IO channels for order statistics and trip locations, throttled stats broadcast, rider request offer/accept/reject events over sockets, offline retry logic through queue (without FCM), event payload validation against event contracts, and optional internal `audit.log.created` stream.
- Deliverables: realtime gateway and event emitter layer.
- Exit criteria: client receives equivalent live updates for dashboard and trip route.

### Phase 8 - Invoices, reports, exports, and feedback

- Goal: implement financial and reporting APIs in Node with parity.
- Implement: invoice creation validation, monthly uniqueness, fee calculator, submit invoice, invoice-order export, rider/store/availability report aggregations and export endpoints with `format=json|csv|xlsx`, async report job endpoints (`reports/jobs`) with `report-export` worker, loyalty account/ledger/rewards/redeem/adjust flows, `loyalty-points-expire` worker job, feedback submit/mine/edit/list/resolve flows, `feedback-escalate` worker job, localized report text where applicable, cacheable report snapshots, and role-restricted audit export endpoints.
- Deliverables: report module + multi-format export service (`json`, `csv`, `xlsx`) + localization-aware response formatting.
- Exit criteria: totals and exported columns match current system outputs.

### Phase 9 - Hardening, observability, and production cutover

- Goal: safely replace the legacy backend in production.
- Implement: contract tests, integration tests, queue/realtime stress tests, cache hit/miss and invalidation monitoring, structured logs/metrics/traces, performance summary endpoints and dashboard wiring, performance testing profile suite (`smoke|baseline|stress|spike|soak`) with threshold gates and trend artifacts, idempotency keys, audit retention/archival jobs, data transition scripts, rollback plan, SLO/capacity validation, production compose overlays, GitHub Actions deploy workflow with image publish + rollout automation, scheduled backup jobs (Postgres/Redis/files), and staging restore drills with evidence.
- Deliverables: release checklist, runbooks, performance baseline/stress/soak reports, production CI/CD deployment templates, backup/restore drill reports, and SSL renewal/expiry monitoring evidence.
- Exit criteria: staged traffic shadowing passes with no critical regressions.

## 5) Node business logic specs to implement (from extracted backend rules)

1. Request dispatch service (`requests`)
   - On create request: create linked trip immediately with selected orders.
   - Dispatch algorithm: select riders by `hub`, `isAvailable=true`, `onTrip=false`, then sort by `turn`.
   - Offer TTL: 30 seconds per rider.
   - Acceptance behavior: atomic accept lock, set request `accepted`, bind rider to trip and orders, set rider `onTrip=true`, clear `turn`, then reindex queue.

2. Rider queue service (`riders`)
   - `assignTurn`: append rider to end of hub queue.
   - `popOut`: remove rider from queue and reindex remaining turns from 1..N.
   - `updateAvailability`: support manual mode and geofence mode.
   - Geofence mode uses hub location + radius check.

3. Shift scheduler service (`rider-shifts`)
   - On shift create: compute end time baseline (8 hours).
   - Schedule async task to mark rider unavailable at shift end + overtime.
   - On overtime extension: cancel old job, reschedule with new countdown.
   - On manual end: mark rider unavailable, clear `turn`, close open availability log.

4. Order state machine service (`orders`)
   - Supported states: `pending -> picked -> onTheWay -> delivered/returned`.
   - Returned requires rider reason.
   - Confirm return writes extra order log with store reason or notes.
   - Rider order update enforces receipt if brand requires receipt.

5. Invoice service (`invoices`)
   - Enforce uniqueness by `store + month + year`.
   - Accept only delivered and non-invoiced orders.
   - Calculate invoice fee:
     - fulfilled fee = sum delivered order delivery fees
     - if fulfilled count < min monthly target, add penalty using minimum zone fee
     - total = fulfilled fee + unfulfilled penalty

6. Realtime service (`realtime`)
   - Channel 1: orders statistics broadcast payload to dashboard clients.
   - Channel 2: trip location ingest; persist location points with optional order linkage.
   - Add send throttling for high-frequency dashboard updates.

7. Analytics and cache service (`analytics`)
   - Cache hub/store analytics responses in Redis.
   - Invalidate directly in API mutation flows on order/trip/store/rider related writes.
   - Apply cache-aside with single-flight key locks to avoid stampede.
   - Use namespace TTL policy (`analytics`, `lookup`, `reports`).
   - Keep cache usage API-only in current phase (no worker cache dependencies).

8. Localization service (`i18n`)
   - Resolve locale via `Accept-Language` and fallback to `en`.
   - Localize response messages and report display fields (`en`, `ar`).

9. Export service (`exports`)
   - Support `json`, `csv`, `xlsx` with consistent column ordering and content type headers.

10. Audit service (`audit`)
    - Provide a single append-only writer used by API, worker, and system tasks.
    - Record actor/source/context fields (`requestId`, `correlationId`, `jobId`) consistently.
    - Enforce strict mode for critical mutations and retry queue for non-critical failures.
    - Apply redaction allowlist before persisting `before/after` payload snapshots.

11. Auth device/session service (`auth-devices`)
    - Create and update `authSessionId` entries on login/social/MFA success paths.
    - List current user sessions with device metadata and current-session flag.
    - Revoke one session or revoke all except current in idempotent way.
    - Reject refresh/socket auth for revoked sessions.

12. Loyalty service (`loyalty`)
    - Resolve or create loyalty account for authenticated user.
    - Process earn/redeem/adjust/expire entries with balance non-negative guard.
    - Keep immutable ledger entries with idempotency key support.
    - Emit audit + optional internal loyalty balance events.

13. Feedback service (`feedback`)
    - Submit one feedback per `(orderId, userId)` after eligibility checks.
    - Enforce rating bounds, comment length, and edit window policy.
    - Trigger escalation queue for low ratings and emit feedback events.
    - Resolve feedback via moderation endpoint with strict audit logging.

14. Performance monitoring service (`monitoring`)
    - Expose `/metrics` with Prometheus-compatible counters/histograms/gauges.
    - Provide summary APIs for endpoint latency/error, queue delay/failures, and cache hit/miss ratios.
    - Enforce bounded-cardinality labels and bounded query windows.
    - Correlate metrics/traces/logs using `requestId` + `correlationId` + `traceId`.

15. Reporting service (`reports`)
    - Validate report filters (`fromDate`, `toDate`, scope ids) with bounded range policy.
    - Build deterministic rider/store/availability aggregates for API + export flows.
    - Support sync export and async export job lifecycle (`queued -> processing -> ready|failed`).
    - Apply scope-aware access checks and audit export request/download events.

## 6) Minimum test plan required per phase

1. API contract tests for each route and query filter.
2. DB tests for unique constraints and status transitions.
3. Queue tests for dispatch timeout, retry, and accept race conditions.
4. Realtime tests for auth, group routing, and message payload shape.
5. Export tests for report/invoice file structure.
6. Audit tests for critical fail-closed mutations, worker audit writes, and redaction rules.
7. Device-session tests for create/list/revoke/revoke-others and revoked refresh denial.
8. Cache tests for miss->set->hit behavior, invalidation after writes, and outage fallback.
9. Loyalty tests for earn/redeem/adjust idempotency, insufficient-balance guard, and expiry job behavior.
10. Feedback tests for duplicate prevention, eligibility checks, edit-window constraints, escalation enqueue, and moderation resolution path.
11. Monitoring tests for metrics scrape validity, summary endpoint RBAC/window validation, and stable metric cardinality.
12. Reporting tests for filter window validation, aggregate parity, export format correctness, and async job state transitions.
13. Performance profile tests for baseline/stress/spike/soak with documented gate evaluation and artifact retention.

## 7) Suggested execution order for fastest value

1. Phase 0 to Phase 2 first to unlock auth and role-based access.
2. Phase 3 and Phase 5 next to enable core CRUD and order operations.
3. Phase 4 and Phase 6 next for rider queue and trip orchestration.
4. Phase 7 and Phase 8 after workflows are stable.
5. Phase 9 as final gate before cutover.
