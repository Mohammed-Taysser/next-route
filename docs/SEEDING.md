# Seeding Guide

## 1. Purpose

Provide a deterministic starter dataset for local/dev environments and automated testing setup.

## 2. Seed Specification (Docs-Only)

Current status:
1. no executable seed script is committed in this repo
2. this document defines the seed contract to implement later

What it seeds (idempotent):
1. city
2. area
3. zone
4. hub
5. hub served zones
6. brand
7. store
8. price list
9. price list zone fee
10. loyalty reward
11. customer feedback (if both user and order rows exist)
12. rider reasons
13. store reasons

Reference index:
- `docs/SCRIPTS_ARCHIVE.md#2-mapping`

## 3. Future Execution Contract

When implementation starts, provide:
1. one deterministic seed command for local/dev
2. idempotent behavior across repeated runs
3. environment-specific seed profiles (`coreReference`, `qaScenario`, `performance`)

## 4. Prerequisites

1. Database schema/migrations already applied.
2. PostGIS extension enabled for geo inserts.
3. `DATABASE_URL` configured.
4. Prisma client generated.

## 5. Behavior

- Script is designed to be idempotent.
- Missing tables are skipped (useful during incremental schema rollout).
- Hard failures stop execution for non-table errors (invalid column, constraint conflict, etc.).

## 6. Notes for Production-Like Environments

1. Do not run this default dev seed in production.
2. Use environment-specific seeding datasets.
3. Keep sensitive user/account records out of static seed files.

## 7. Recommended Seed Layers

1. `core-reference`:
- geo, hub, brand, store, pricing, reasons.

2. `qa-scenario`:
- users/riders/trips/orders for test cases.

3. `performance`:
- bulk synthetic records for load tests.
