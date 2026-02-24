# Scripts Archive (Docs-Only)

## 1. Purpose

This repository is currently docs-only for implementation planning.
Executable files under `scripts/` are intentionally removed.

Use the specifications below as the source of truth until code implementation starts.

## 2. Mapping

1. `scripts/env-loader.ts`
   - spec: `docs/operations/ENV_AND_CONFIG.md` (section `1.1 dotenv-flow Stage Loading`)
   - summary: stage resolution (`APP_STAGE` -> `NODE_ENV`) and `.env*` precedence.

2. `scripts/cache-layer.ts`
   - spec: `docs/domain/CACHING_LAYER.md`
   - summary: API-only cache-aside design, keying, TTLs, direct post-commit invalidation.

3. `scripts/reporting-engine.ts`
   - spec: `docs/domain/REPORTING_SYSTEM.md`
   - summary: reporting filters, aggregation behavior, export and async job lifecycle.

4. `scripts/performance-monitoring.ts`
   - spec: `docs/operations/PERFORMANCE_MONITORING.md`
   - summary: metrics taxonomy, summary endpoints, alerting baseline, security controls.

5. `scripts/performance-testing.ts`
   - spec: `docs/operations/PERFORMANCE_TESTING.md`
   - supporting strategy: `docs/operations/TEST_STRATEGY.md`
   - summary: workload profiles, thresholds, release gates, and scenario contract.

6. `scripts/loyalty-engine.ts`
   - spec: `docs/domain/LOYALTY_PROGRAM.md`
   - summary: account/ledger/reward/redemption rules and audit expectations.

7. `scripts/feedback-engine.ts`
   - spec: `docs/domain/CUSTOMER_FEEDBACK_SYSTEM.md`
   - summary: submit/edit/resolve lifecycle and escalation behavior.

8. `scripts/seed.ts`
   - spec: `docs/domain/SEEDING.md`
   - summary: deterministic profile-based seeding contract with CLI modes, preflight checks, idempotency, batch writes, analytics, and structured error model.

9. Postman collection refresh
   - no script required in this repo
   - use direct OpenAPI import from `docs/OPENAPI.yaml` in Postman

## 3. Status Rule

Until implementation begins:

1. do not add executable scripts under `scripts/`
2. update docs contracts first
3. keep generated artifacts aligned with docs (`OPENAPI`, Postman export, examples)
