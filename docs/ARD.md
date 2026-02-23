# Application Architecture Document (ARD)

## 1. Purpose

Define the target Node.js architecture to implement NextRoute business logic with parity to the current backend behavior.

## 2. Scope

- In scope:
  - REST APIs for users, hubs, stores, prices, orders, requests, trips, invoices, reports, loyalty, feedback
  - Rider queue and shift scheduling logic
  - Realtime updates via Socket.IO
  - Redis-backed queue/cache
  - Local server file uploads (no cloud object storage)
- Out of scope:
  - Implementing any legacy framework code
  - Mobile/frontend implementation details

## 3. Non-Functional Requirements

- Type-safe backend (TypeScript)
- Transactional consistency for request acceptance and order/trip updates
- Concurrency safety for rider assignment
- Horizontal scalability for API + workers
- Full auditability for API, worker, and system actions

## 4. Target Stack

- Runtime/API: Node.js, TypeScript, Express
- Validation: Zod
- DB: PostgreSQL + PostGIS
- ORM: Prisma
- Queue/Cache: Redis + BullMQ
- Realtime: Socket.IO
- Uploads: Multer + local filesystem
- Request context propagation: AsyncLocalStorage
- Testing: Vitest + Supertest + Testcontainers
- Observability: Pino logs + Prometheus metrics

## 5. High-Level Architecture

```mermaid
flowchart LR
  C[Client Apps] --> API[Express API]
  C --> WS[Socket.IO Gateway]
  API --> AUD[Audit Service]
  API --> PG[(PostgreSQL + PostGIS)]
  API --> REDIS[(Redis)]
  API --> FS[(Local Upload Storage)]
  API --> Q[BullMQ Queues]
  API --> MON[Monitoring Stack]
  Q --> W[Worker Processes]
  W --> AUD
  AUD --> PG
  W --> PG
  W --> REDIS
  W --> WS
  W --> MON
```

## 6. Logical Modules

- `auth`: login/refresh/session + OAuth social login + MFA + logged-device tracking
- `users`: users + profiles + role checks + permissions
- `hubs-zones`: city/area/zone/hub + hub analytics + rider assignment to hub
- `stores-brands`: stores/brands + store analytics + delivery-fee adjustment
- `pricing`: price lists, zone fees, templates
- `orders`: order lifecycle, reasons, logs, route lookup
- `requests`: request creation, pending pool, acceptance orchestration
- `trips`: trip lifecycle, route points, reassignment
- `invoices`: invoice lifecycle and fee calculation
- `reports`: rider/store/availability reports + exports + async report jobs
- `loyalty`: account balance, ledger, rewards, redeem, and admin adjustment
- `feedback`: post-order rating/comment submission, moderation, and resolution
- `realtime`: socket channels and event dispatch
- `audit`: append-only audit records, retention, and query/export
- `cache`: Redis-backed cache service with namespace TTL + invalidation
- `monitoring`: metrics registry, performance summaries, and alert signal publishing

## 7. Critical Workflows

### 7.1 Request Dispatch Workflow

1. Create request with store and orders.
2. Create linked trip.
3. Worker selects eligible riders in queue order.
4. Worker emits socket offer event to rider.
5. Rider accepts within TTL window.
6. System atomically marks request accepted and binds rider to trip/orders.
7. Rider queue reindexed.

### 7.2 Rider Shift and Availability

1. Rider toggles availability manually or by geofence check.
2. Shift end job marks rider unavailable and clears queue position.
3. Overtime update cancels old job and reschedules.
4. Availability logs track unavailable duration windows.

### 7.3 Order Status and Return Confirmation

1. Status change updates order and inserts log entry.
2. Returned status requires rider reason.
3. Store confirms return with reason or notes and creates follow-up log.
4. Delivered status sets delivery timestamp.

### 7.4 Loyalty Accrual and Redemption

1. Eligible earn event triggers points accrual.
2. System writes loyalty ledger entry and updates account balance.
3. User lists rewards and redeems if points are sufficient.
4. Redemption writes ledger + redemption record + audit event.

### 7.5 Customer Feedback Lifecycle

1. User submits one feedback per delivered order.
2. API validates rating bounds and feedback eligibility window/rules.
3. System persists feedback and emits audit event.
4. Low ratings enqueue escalation job and optionally notify operator streams.
5. Admin/operator resolves feedback with action note and audit trace.

### 7.6 Reporting Lifecycle

1. user queries report with validated date/scope filters.
2. service aggregates data from normalized tables with deterministic formulas.
3. for direct export, service streams formatted payload (`json|csv|xlsx`).
4. for async export, API creates `reportExportJob` and enqueues `report-export`.
5. worker writes file metadata, updates job status, and emits ready/failed events.

### 7.7 Performance Monitoring Lifecycle

1. middleware records request metrics and request duration histograms.
2. services/workers emit queue/cache/db metrics.
3. API exposes metrics endpoint for scrape.
4. privileged monitoring endpoints aggregate recent performance slices.
5. alert pipeline evaluates SLO thresholds and triggers incident workflow.

## 8. Realtime Channels

- `ordersUpdates`: dashboard statistics stream
- `trip:{tripId}`: route/location stream
- `rider:{riderId}`: request offer and acceptance events
- `user:{userId}`: account-scoped updates (session/loyalty)
- `operator:hub:{hubId}`: operator-side updates

## 9. Queue Design

- `dispatch-request-dispatch`: sequential rider offers and timeout handling
- `shift-end`: rider unavailability scheduling
- Optional:
  - `analytics-refresh`
  - `report-export`
  - `loyalty-points-expire`
  - `feedback-escalate`
  - `performance-snapshot`
  - `cache-invalidate` (future mode only; disabled in current API-only cache phase)
  - `audit-log-write` (retry queue for non-critical audit failures)

## 10. Consistency and Concurrency Strategy

- Use DB transactions for:
  - request acceptance
  - rider assignment updates
  - trip/order binding
  - critical audit writes for mutating actions
- Use Redis lock keys for accept race protection:
  - `lock:dispatchRequest:{id}:accept`
- Idempotency keys for create/accept endpoints where retry is likely.

## 11. Security and Access Control

- JWT auth for API and sockets
- Device/session tracking with self-service revoke endpoints
- Role + action-level permission checks
- Strict input validation with Zod DTOs
- Upload file type/size restrictions

## 12. Delivery Milestones

1. Foundation + Auth + Users
2. Master data + Pricing
3. Orders + Requests + Trips
4. Realtime + Reports + Loyalty + Feedback + Monitoring + Hardening

## 13. Cross-Cutting Implementation Patterns

1. Use one request validation middleware to parse and normalize `body`, `query`, and `params` before controllers.
2. Enforce fail-fast startup with typed environment validation.
3. Keep Redis integrations fail-fast and observable; degraded cache paths must not break core API flows.
4. Use deterministic transactional updates for multi-entity mutations and dependent recalculation paths.
5. Standardize API test helpers for auth, error assertions, and rate-limit validation.
