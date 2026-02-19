# Scripts Archive (Docs-Only)

## 1. Purpose

This repository is currently docs-only for implementation planning.
Executable files under `scripts/` are intentionally removed.

Use the specifications below as the source of truth until code implementation starts.

## 2. Mapping

1. `scripts/env-loader.ts`
- spec: `docs/ENV_AND_CONFIG.md` (section `1.1 dotenv-flow Stage Loading`)
- summary: stage resolution (`APP_STAGE` -> `NODE_ENV`) and `.env*` precedence.

2. `scripts/cache-layer.ts`
- spec: `docs/CACHING_LAYER.md`
- summary: API-only cache-aside design, keying, TTLs, direct post-commit invalidation.

3. `scripts/reporting-engine.ts`
- spec: `docs/REPORTING_SYSTEM.md`
- summary: reporting filters, aggregation behavior, export and async job lifecycle.

4. `scripts/performance-monitoring.ts`
- spec: `docs/PERFORMANCE_MONITORING.md`
- summary: metrics taxonomy, summary endpoints, alerting baseline, security controls.

5. `scripts/performance-testing.ts`
- spec: `docs/PERFORMANCE_TESTING.md`
- supporting strategy: `docs/TEST_STRATEGY.md`
- summary: workload profiles, thresholds, release gates, and scenario contract.

6. `scripts/loyalty-engine.ts`
- spec: `docs/LOYALTY_PROGRAM.md`
- summary: account/ledger/reward/redemption rules and audit expectations.

7. `scripts/feedback-engine.ts`
- spec: `docs/CUSTOMER_FEEDBACK_SYSTEM.md`
- summary: submit/edit/resolve lifecycle and escalation behavior.

8. `scripts/seed.ts`
- spec: `docs/SEEDING.md`
- summary: deterministic seed dataset scope and prerequisites.

9. `scripts/generate-postman-collection.mjs`
- spec: `docs/POSTMAN_GENERATION.md`
- summary: generation contract from `docs/OPENAPI.yaml` to Postman collection JSON.

## 3. Status Rule

Until implementation begins:
1. do not add executable scripts under `scripts/`
2. update docs contracts first
3. keep generated artifacts aligned with docs (`OPENAPI`, Postman export, examples)

