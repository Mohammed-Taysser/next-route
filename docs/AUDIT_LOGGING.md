# Audit Logging

## 1. Purpose

Define a single audit logging model to track all critical actions from:
- API requests
- background workers
- internal/system tasks

Goal:
- answer `who did what, when, where, and with what result`
- support incident response and compliance reviews
- keep behavior consistent across API and worker paths

## 2. Scope

Must be audited:
1. Authentication and authorization actions (login, reset password, permission updates, session revoke actions).
2. Mutating business actions (order/request/trip/rider/invoice state changes).
3. Worker decisions and side effects (dispatch offers, expiry, shift-end tasks, retries).
4. Loyalty point changes (earn/redeem/adjust/expire) and redemption actions.
5. Customer feedback actions (submit/edit/escalate/resolve).
6. Reporting actions (query with privileged scope, export job create/download/failure).
7. Cache invalidation actions for mutation paths that affect read models.
8. Monitoring/alert configuration changes and manual alert acknowledgements.
9. System actions (scheduled jobs, startup migrations, bulk scripts, admin scripts).

Out of scope:
- high-volume debug logs
- metrics-only telemetry without business context

## 3. Audit Event Model

Each audit record is append-only and immutable.
Contract fields are camelCase at API/service boundaries.

Required fields:
- `id` (UUID)
- `occurredAt` (UTC timestamp)
- `source` (`api | worker | system`)
- `action` (stable machine name, e.g. `order.statusChanged`)
- `entityType` (e.g. `order`, `request`, `trip`)
- `entityId` (string to support numeric/uuid ids)
- `result` (`success | failure`)

Actor/context fields:
- `actorType` (`user | service | system`)
- `actorUserId` (nullable FK to `user`)
- `actorService` (e.g. `dispatch-worker`, `shift-worker`)
- `requestId` (for API correlation)
- `correlationId` (cross-service flow id)
- `traceId` (APM/trace bridge)
- `ipAddress`, `userAgent` (API only, nullable)
- `jobName`, `jobId`, `attempt` (worker only, nullable)

Payload fields:
- `beforeState` (JSONB, nullable)
- `afterState` (JSONB, nullable)
- `metadata` (JSONB, non-null default `{}`)
- `errorCode` (nullable)

## 4. Storage Schema (PostgreSQL)

Suggested table:

```sql
CREATE TABLE auditLog (
  id uuid PRIMARY KEY,
  occurredAt timestamptz NOT NULL DEFAULT now(),
  source text NOT NULL CHECK (source IN ('api','worker','system')),
  action text NOT NULL,
  entityType text NOT NULL,
  entityId text NOT NULL,
  result text NOT NULL CHECK (result IN ('success','failure')),
  actorType text NOT NULL CHECK (actorType IN ('user','service','system')),
  actorUserId bigint NULL REFERENCES "user"(id),
  actorService text NULL,
  requestId uuid NULL,
  correlationId uuid NULL,
  traceId text NULL,
  ipAddress inet NULL,
  userAgent text NULL,
  jobName text NULL,
  jobId text NULL,
  attempt int NULL,
  beforeState jsonb NULL,
  afterState jsonb NULL,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  errorCode text NULL
);
```

Indexes:
1. `auditLog (occurredAt DESC)`
2. `auditLog (entityType, entityId, occurredAt DESC)`
3. `auditLog (actorUserId, occurredAt DESC)` where `actorUserId IS NOT NULL`
4. `auditLog (source, action, occurredAt DESC)`
5. `auditLog (correlationId)` where `correlationId IS NOT NULL`

## 5. Write Strategy

### 5.1 API Actions

- Build request context in middleware (`requestId`, `correlationId`, actor data).
- For mutating endpoints, write audit records in the same DB transaction when possible.
- Use `result=failure` records on rejected mutations caused by business rules or auth failure.

### 5.2 Worker Actions

- Include queue metadata (`jobName`, `jobId`, `attempt`).
- On each major worker transition (offer sent, offer timeout, request expired, shift auto-end), write audit records.
- Worker retries must be idempotent; duplicate writes should be prevented with deterministic dedupe key in `metadata`.

### 5.3 System Actions

- Startup tasks, migration scripts, and scheduled jobs log with `source=system`.
- Use `actorType=system` and `actorService=api-bootstrap` (or task name).

## 6. Strictness Policy

Critical actions are fail-closed if audit write fails:
1. request accept
2. order status change
3. trip end/reassign
4. permission updates
5. password reset
6. logged-device revoke operations
7. loyalty redeem and admin adjust operations
8. feedback resolve operations

Non-critical actions are best-effort:
- write warning log with context
- enqueue retry job (`audit-log-write`) if enabled

## 7. Redaction Policy

Never store plaintext:
- passwords
- JWTs/refresh tokens
- reset tokens
- full payment secrets

Mask or hash sensitive identifiers before writing `beforeState`/`afterState`.
Use allowlist-based serialization for audit payloads, not raw object dumps.

## 8. Retention and Access

- Keep hot audit data in DB for `AUDIT_RETENTION_DAYS` (default 180).
- Archive older partitions/files before deletion.
- Restrict read access to admin/compliance roles.
- Exports must support `json|csv|xlsx` with role checks and row limits.

## 9. Operational Metrics and Alerts

Track:
1. `audit_write_total{source,result}`
2. `audit_write_duration_ms`
3. `audit_retry_queue_depth`

Alert when:
1. `result=failure` exceeds 0.5% for 5 minutes.
2. audit retry queue grows continuously for 10 minutes.
3. no audit events from active worker for 5 minutes during load.

## 10. Query Recipes

Order timeline:

```sql
SELECT occurredAt, action, actorUserId, result, afterState
FROM auditLog
WHERE entityType = 'order' AND entityId = '12345'
ORDER BY occurredAt DESC;
```

Dispatch incident by correlation:

```sql
SELECT occurredAt, source, action, entityType, entityId, metadata, errorCode
FROM auditLog
WHERE correlationId = '00000000-0000-0000-0000-000000000000'
ORDER BY occurredAt ASC;
```

## 11. Implementation Checklist

1. Create `auditLog` table and indexes.
2. Add request-context middleware and correlation propagation.
3. Add `AuditService` used by API controllers and workers.
4. Instrument all mutating endpoints and worker handlers.
5. Add audit test suite (API + worker + system).
6. Add retention/archival job and monitoring dashboards.
