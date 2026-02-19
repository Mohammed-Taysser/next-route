# Multi-Tenancy

## 1. Purpose

Define the multi-tenant contract for the Node platform so data isolation, auth, routing, cache, queue, and reporting remain correct across tenants.

All contracts use `camelCase`.

## 2. Recommended Model

Recommended for current phase:
1. shared database
2. shared schema
3. `tenantId` on tenant-owned records

Why:
1. lowest operational complexity
2. fast rollout from current single-tenant shape
3. easy to enforce in API/service boundaries with deterministic query rules

Future upgrade path:
1. schema-per-tenant for stronger isolation
2. database-per-tenant for strict legal/compliance isolation

## 3. Tenant Identity Resolution

Resolve tenant using deterministic priority:
1. JWT/session claim (`tenantId`) for authenticated requests
2. explicit header (`X-Tenant-Id`) for trusted service-to-service/internal requests
3. subdomain mapping (`{tenantSlug}.api.example.com`) when enabled

Rules:
1. if `tenantId` is missing for tenant-scoped endpoints, reject request
2. if header tenant conflicts with token tenant, reject request
3. write `tenantId` into request context and correlation/audit metadata

## 4. Data Isolation Contract

## 4.1 Core Tenant Tables

1. `tenant`
- `id`
- `slug` (unique)
- `name`
- `status` (`active|suspended|deleted`)
- `createdAt`, `updatedAt`

2. `tenantMembership`
- `tenantId`
- `userId`
- `role`
- `status`
- unique `(tenantId, userId)`

## 4.2 Entity Classification

1. tenant-scoped entities:
- orders, requests, trips, riders, stores, invoices, loyalty, feedback, report jobs, audit logs

2. global entities (no `tenantId`):
- static shared reference data only (example: country list) when intentionally global

3. cross-tenant admin entities:
- allowed only for super-admin workflows with explicit authorization policy

## 4.3 Schema Rules

1. add non-null `tenantId` to all tenant-scoped tables
2. include `tenantId` in unique constraints
3. include `tenantId` in major indexes used by filters

Examples:
1. unique `(tenantId, username)`
2. unique `(tenantId, code)`
3. unique `(tenantId, storeId, month, year)`
4. index `(tenantId, status, createdAt)`

## 5. Query and Service Rules

Mandatory rule:
1. every tenant-scoped read/write must include `tenantId`

Guardrail checklist:
1. repository helpers require `tenantId` as explicit argument
2. no fallback to "all tenants" in business queries
3. pagination/count queries must use same tenant filter
4. join paths must include same-tenant constraint on both sides

Optional hard isolation:
1. PostgreSQL RLS policies by `tenantId` for defense-in-depth

## 6. API and Auth Contract

1. access token/session must include `tenantId`
2. login/session creation resolves user memberships and selected tenant
3. tenant switch endpoint (optional) must issue new token/session bound to selected tenant
4. super-admin endpoints that span tenants must be explicitly documented and audited

Related docs:
1. `docs/OAUTH_SOCIAL_LOGIN.md`
2. `docs/MFA.md`
3. `docs/DEVICE_TRACKING.md`

## 7. Cross-Cutting Concerns

## 7.1 Caching (Current API-Only Cache Phase)

1. cache keys must include tenant scope:
- `trust:cache:v1:tenant:{tenantId}:{namespace}:{scopeHash}`
2. invalidation must target tenant-specific keys only
3. never share cached tenant data across key spaces

## 7.2 Queue and Workers

1. queue payloads must carry `tenantId`
2. jobId/idempotency keys should include `tenantId`
3. worker queries must enforce `tenantId` filters

## 7.3 Socket Channels

1. namespace/socket rooms by tenant:
- `tenant:{tenantId}:ordersUpdates`
- `tenant:{tenantId}:trip:{tripId}`
2. reject subscriptions when session tenant and room tenant mismatch

## 7.4 Upload and Export Paths

1. store files under tenant-prefixed paths:
- `uploads/tenant/{tenantId}/...`
- `exports/tenant/{tenantId}/...`
2. download authorization must verify `tenantId`

## 7.5 Audit and Monitoring

1. all audit records include `tenantId`
2. all monitoring summaries support tenant-scoped filters
3. cross-tenant dashboards restricted to privileged roles

## 8. Reporting and Export Rules

1. report queries must always include `tenantId`
2. export jobs must store `tenantId`
3. generated files and download links are tenant-bound
4. reporting aggregates must never combine tenants by default

Related docs:
1. `docs/REPORTING_SYSTEM.md`
2. `docs/EXPORT_FORMATS.md`
3. `docs/AUDIT_LOGGING.md`

## 9. Environment and Configuration

Suggested variables:
1. `MULTI_TENANCY_ENABLED=true`
2. `TENANT_RESOLUTION_MODE=jwt` (`jwt|header|subdomain`)
3. `TENANT_HEADER_NAME=X-Tenant-Id`
4. `TENANT_REQUIRED_ON_ALL_API=true`
5. `TENANT_ALLOW_SUPER_ADMIN_CROSS_SCOPE=false`
6. `TENANT_CACHE_PREFIX_MODE=required`
7. `TENANT_RLS_ENABLED=false` (enable when policies are ready)

## 10. Migration from Single Tenant

Recommended order:
1. create `tenant` and `tenantMembership`
2. create default tenant row
3. add nullable `tenantId` columns to tenant-scoped tables
4. backfill existing data with default tenant id
5. update indexes/uniques to include `tenantId`
6. make `tenantId` non-null
7. enforce API/service tenant filters
8. add tenant-aware cache keys, queue payloads, socket rooms, and file paths
9. run leak tests before production enablement

Rollback posture:
1. keep pre-migration backups
2. keep feature flag for multi-tenancy gate
3. disable tenant-required enforcement if emergency rollback is needed

## 11. Test Checklist

1. tenant A cannot read tenant B records for every tenant-scoped endpoint
2. tenant A cannot mutate tenant B records
3. list/count endpoints remain tenant-consistent
4. cache keys for two tenants never collide
5. queue jobs include tenant context and process only matching rows
6. socket subscriptions are rejected for mismatched tenant rooms
7. report exports from one tenant cannot be downloaded by another tenant
8. audit rows include `tenantId` for API, worker, and system actions

## 12. Error Codes

1. `TENANT_REQUIRED`
2. `TENANT_NOT_FOUND`
3. `TENANT_MISMATCH`
4. `TENANT_ACCESS_FORBIDDEN`
5. `TENANT_CONTEXT_INVALID`
6. `TENANT_SCOPE_VIOLATION`

## 13. Open Decisions to Lock

1. final tenant resolution priority (`jwt` only vs `jwt+header+subdomain`)
2. whether users can belong to multiple tenants at launch
3. whether super-admin cross-tenant read is enabled at launch
4. when to enable DB-level RLS
5. legal/compliance requirements that may require schema-per-tenant or DB-per-tenant
