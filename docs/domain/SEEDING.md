# Seeding Guide

## 1. Purpose

Define a production-style seed contract for future `scripts/seed.ts` implementation.
This is docs-only for now (no executable seed script committed).

Goals:

1. deterministic datasets for local/dev/CI
2. idempotent reruns
3. profile-based seed behavior (`coreReference`, `qaScenario`, `performance`, `sampleFile`)
4. safe operation with clear validation, logs, and rollback expectations

Reference index:

- `docs/operations/SCRIPTS_ARCHIVE.md#2-mapping`
- `docs/architecture/ERD.md` (tables + constraints)
- section `Schema Constraints` in `docs/architecture/ERD.md`

## 2. Seed Modes and Profiles

### 2.1 Profile Definitions

1. `coreReference`
   - static business reference rows
   - `city`, `area`, `zone`, `hub`, `hubServedZone`, `brand`, `store`, `priceList`, `priceListZoneFee`, `riderReason`, `storeReason`, `loyaltyReward`

2. `qaScenario`
   - test-ready operational rows
   - `user`, role profiles, `riderShift`, `order`, `request`, `trip`, `orderLog`, `requestLog`, `tripOrder`, `tripLocation`, optional `customerFeedback`

3. `performance`
   - bulk synthetic rows for load and reporting validation
   - high-volume `order`, `request`, `trip`, logs, and reporting-ready distributions

4. `sampleFile`
   - fully controlled JSON input (deterministic fixture packs)
   - useful for product demos and bug reproduction

### 2.2 Mode Behavior

1. `--mode coreReference`: only foundational entities
2. `--mode qaScenario`: depends on core references (create if absent)
3. `--mode performance`: can reuse existing core references and generate bulk operational data
4. `--mode sampleFile`: read only from `--file` payload

## 3. CLI Contract (Future `scripts/seed.ts`)

Required baseline options:

1. `--mode <coreReference|qaScenario|performance|sampleFile>` (default: `coreReference`)
2. `--clean` (optional; clear target profile tables before seed)
3. `--batchSize <number>` (default: `1000`, minimum `1`)
4. `--analytics` (print time/memory/query counters)
5. `--file <path>` (required in `sampleFile` mode)
6. `--fakerSeed <number>` (default fixed value for deterministic random generation)
7. `--password <string>` (default from env; hash before insert)
8. `--tenantKey <string>` (optional for multi-tenant scoped seeds)
9. `--dryRun` (validate and print plan without writing)
10. `--failFast` (default `true`; stop on first hard failure)
11. `--allowProduction` (default `false`; explicit override gate)

Recommended extended options:

1. `--usersCount`, `--storesCount`, `--ridersCount`, `--ordersCount`, `--tripsCount`
2. `--fromDate`, `--toDate` for temporal distribution in performance profile
3. `--profileVersion <string>` for fixture compatibility tracking

## 4. Sample JSON Contract (`sampleFile` Mode)

Use stable references instead of numeric indexes where possible.

```json
{
  "meta": {
    "seedVersion": "2026-02-20",
    "profile": "sampleFile",
    "fakerSeed": 4242
  },
  "users": [
    {
      "externalKey": "admin-1",
      "fullName": "System Admin",
      "email": "admin@example.test",
      "mobileNo": "+15550000001",
      "role": "ADMIN"
    }
  ],
  "geo": {
    "cities": [{ "externalKey": "city-riyadh", "nameEn": "Riyadh" }],
    "areas": [{ "externalKey": "area-north", "cityKey": "city-riyadh", "nameEn": "North" }],
    "zones": [{ "externalKey": "zone-a1", "areaKey": "area-north", "nameEn": "A1" }]
  },
  "hubs": [
    {
      "externalKey": "hub-main",
      "name": "Main Hub",
      "homeZoneKey": "zone-a1",
      "radiusMeters": 6000
    }
  ],
  "stores": [
    {
      "externalKey": "store-100",
      "name": "Store 100",
      "hubKey": "hub-main"
    }
  ]
}
```

Validation expectations:

1. unknown `externalKey` references fail preflight
2. duplicate external keys fail preflight
3. enum fields must match docs (`role`, status enums, export formats)
4. phone fields must pass E.164 (`mobileNo`)

## 5. Determinism and Idempotency Rules

1. set faker seed (`faker.seed(...)`) before generation
2. derive timestamps from fixed anchor time + deterministic offsets
3. use `upsert`/`connectOrCreate` based on natural unique keys
4. include a `seedRun` audit record (profile, version, startedAt, completedAt, status, stats)
5. support safe reruns without duplicate business rows
6. make profile datasets commutative where possible (core before scenario/performance)

## 6. Insert Order and Transaction Strategy

Recommended order:

1. geo (`city -> area -> zone`)
2. network (`hub -> hubServedZone`)
3. commercial (`brand -> store -> priceList -> priceListZoneFee`)
4. users and role profiles
5. operations (`order -> request -> trip -> logs`)
6. cross-cutting (`loyaltyReward`, optional `feedback`)

Write behavior:

1. use chunked writes with `createMany` for bulk entities
2. wrap related entity groups in transactions
3. recoverable conflicts can skip/continue by mode policy
4. hard constraints must fail with structured error output

## 7. Preflight Checks

Run before writes:

1. block production by default (`NODE_ENV=production` requires `--allowProduction`)
2. verify DB connectivity + migration state
3. verify required extensions (PostGIS for location fields)
4. validate profile option combinations
5. validate sample JSON schema in `sampleFile` mode
6. verify uniqueness collisions for immutable fixture keys

## 8. Data Quality and Business Rules

Seeded data should obey domain constraints:

1. role values use readable enums (`SUPER_ADMIN`, `ADMIN`, `OPERATOR`, `HUB_MANAGER`, `RIDER`, `STORE_USER`, `BRAND_USER`)
2. `mobileNo` is E.164 compliant
3. queue fields (`turn`, `isAvailable`, `onTrip`) remain logically consistent
4. order/request/trip states follow valid state machines
5. invoice month/year and pricing constraints stay valid
6. geospatial points are valid and inside expected region bounds

## 8.1 Permission Bootstrap Contract

Seed profile must include deterministic RBAC bootstrap data when authz is enabled:

1. permission catalog rows from `docs/contracts/RBAC_MATRIX.md` key grammar (`{action}:{module}`)
2. permission groups/templates (`superAdmin`, `operationsManager`, `storeManager`, `supportManager`)
3. role-to-group binding matrix with stable ids/keys
4. optional direct user permission overrides for QA scenarios

Rules:

1. role bootstrap is idempotent (upsert by stable key, never duplicate groups/permissions)
2. missing mandatory permission keys fail preflight with explicit error
3. permission removals are explicit (no silent delete on rerun unless `--clean`)
4. seeded privileged roles must include at least one login-capable account per environment

## 9. Analytics and Output

When `--analytics` is enabled, print:

1. elapsed time by stage and total
2. inserted/updated/skipped/failure counts per entity
3. memory usage snapshot (`rss`, `heapUsed`)
4. optional DB query count summary
5. first demo credentials summary (non-sensitive, masked where needed)

Example terminal summary:

```text
Seed completed
- mode: qaScenario
- users: inserted=120 updated=0 skipped=10
- orders: inserted=5000 updated=0 skipped=0
- elapsedMs: 18432
- rssMb: 210.4
```

## 10. Error Model

Classify and report with stable codes:

1. `SEED_VALIDATION_ERROR` (bad CLI or invalid sample payload)
2. `SEED_PREREQUISITE_ERROR` (DB/extension/migration missing)
3. `SEED_CONSTRAINT_ERROR` (unique/fk/check violation)
4. `SEED_IO_ERROR` (file missing/invalid JSON)
5. `SEED_RUNTIME_ERROR` (unexpected runtime failure)

Each failure should include:

1. `entity`
2. `operation`
3. `batch`
4. `rootCause`
5. `suggestedFix`

## 11. Security and Safety

1. never commit real credentials or production PII in seed fixtures
2. hash all seeded passwords
3. redact secrets in logs
4. limit seed command to approved environments by default
5. include audit entries for seed runs when audit logging is enabled

## 12. Example Commands

```bash
# Core references only
pnpm seed --mode coreReference

# QA scenario with clean start
pnpm seed --mode qaScenario --clean --batchSize 2000 --analytics

# Performance seed for load testing
pnpm seed --mode performance --ordersCount 200000 --tripsCount 50000 --fakerSeed 20260220

# Controlled fixture pack
pnpm seed --mode sampleFile --file prisma/seed-data.json --clean --analytics

# Validation only (no writes)
pnpm seed --mode sampleFile --file prisma/seed-data.json --dryRun
```

## 13. Implementation Checklist

1. finalize JSON schema and store sample fixtures under `prisma/seeds/`
2. implement CLI parser and option validation
3. implement preflight checks and production guardrails
4. implement deterministic builders for each profile
5. implement batch insert helpers and transactional stage execution
6. implement analytics and structured error output
7. add integration tests for idempotency and constraint compliance

## 14. CLI UX and operator feedback

1. Print clear progress per stage and per batch (`inserted/total/percent`).
2. Show deterministic completion summary (`inserted`, `updated`, `skipped`, `failed` by entity).
3. Include startup mode summary (`mode`, `dryRun`, `clean`, `batchSize`, `fakerSeed`) before writes.
4. Emit actionable error output with entity and suggested fix for failed batches.
