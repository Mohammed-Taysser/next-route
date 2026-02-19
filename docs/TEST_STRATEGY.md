# Test Strategy

## 1. Goals

1. Preserve business behavior parity.
2. Prevent regressions in state transitions and dispatch logic.
3. Prove concurrency safety for request acceptance and queue updates.

## 2. Test Layers

## 2.1 Unit tests

Scope:
- pure functions
- serializers/mappers
- scoring/selection utilities
- state transition guards

Tools:
- Vitest

## 2.2 Integration tests

Scope:
- service + database + redis interaction
- worker flows
- transaction and lock behavior

Tools:
- Vitest + Testcontainers (Postgres, Redis)

## 2.3 API contract tests

Scope:
- endpoints from `docs/API_CONTRACT_SNAPSHOT.md`
- request/response shape and status codes
- query filters and pagination shape

Tools:
- Supertest

## 2.4 Realtime tests

Scope:
- socket auth handshake
- channel subscription
- expected event payloads for requests/trips/orders updates

Tools:
- socket.io-client test harness

## 2.5 Load and concurrency tests

Scope:
- simultaneous request accept attempts
- dispatch throughput
- queue consistency under parallel updates

Tools:
- k6 or Artillery

Execution contract:
- `docs/PERFORMANCE_TESTING.md`

## 2.6 Performance gate evaluation

1. Use deterministic thresholds aligned with `docs/SLOS_AND_CAPACITY.md`.
2. Evaluate scenario outputs using the deterministic gates in `docs/PERFORMANCE_TESTING.md`.
3. Persist run metadata (environment, commit SHA, seed profile) with artifacts.

## 3. Mandatory Test Scenarios

1. Request accept race (2+ riders, one winner only).
2. Accept after TTL expiration returns deterministic error.
3. Trip end blocked while active orders exist.
4. Returned order requires rider reason.
5. Confirm return blocked if order not returned.
6. Invoice uniqueness by store/month/year.
7. Invoice rejects non-delivered/already-invoiced orders.
8. Store fee adjustment rejects invalid values and invalid store IDs.
9. Rider queue reindex remains gap-free and collision-free.
10. Socket events emitted on request offer/accept and trip updates.
11. User/rider create-update rejects invalid `mobileNo` and persists normalized E.164 value.
12. Social auth (Google/Facebook/GitHub) start/callback/exchange paths validate provider/state/token correctly.
13. MFA login path enforces `requiresMfa` and blocks token issuance until verify/recovery succeeds.
14. Device tracking session flows: login creates session, list returns own sessions, revoked session cannot refresh, and `revoke-others` keeps current session only.
15. Cache correctness flows: miss->set->hit path, mutation invalidation, and cache outage fallback.
16. Loyalty flows: points earn writes ledger, redeem enforces available balance/reward state, and admin adjust is idempotent/audited.
17. Feedback flows: one feedback per `(orderId, userId)`, rating bounds, edit-window enforcement, low-rating escalation enqueue, and admin resolve audit trail.
18. Performance monitoring flows: `/metrics` scrape contract, summary endpoint RBAC/window validation, and stable metric cardinality under load.
19. Reporting flows: date-range validation, scope filters, deterministic aggregates, sync export headers, and async report job status lifecycle.
20. Soak profile shows no unbounded memory trend, queue backlog drift, or progressive latency degradation.
21. Backup restore drill restores DB + Redis + files in staging and passes smoke checks.
22. SSL checks validate HTTP->HTTPS redirect, valid certificate chain, and successful `wss://` socket connectivity.
23. Env loader resolves `dotenv-flow` stage precedence correctly (`.env` < `.env.{stage}` < `.env.{stage}.local`).

## 4. Coverage Targets

- Unit coverage: >= 80% for service and utility layers
- Critical-path coverage: 100% for:
  - request acceptance transaction
  - order state transitions
  - invoice validation rules
  - queue turn update logic

## 5. CI Pipeline Gates

1. Lint and typecheck pass.
2. Unit and integration suites pass.
3. Contract suite pass.
4. Concurrency suite pass (or nightly mandatory).
5. Nightly baseline performance profile passes threshold gates.
6. Build artifact generation pass.
7. Docker image build and publish pipeline passes on release branches.
8. Latest backup workflow/job status is healthy before release candidate promotion.

## 6. Test Data Strategy

1. Use deterministic fixture factories.
2. Seed minimal base entities: users, hubs, zones, stores, prices.
3. Isolate tests with fresh schema/db per suite or transactional rollback.

## 7. Exit Criteria Before Production

1. No failing critical-path tests.
2. No unresolved `P0/P1` defects.
3. Concurrency race tests stable for repeated runs.
4. Smoke tests pass against staging deployment.
5. Pre-release performance profile suite (`baseline`, `stress`, `spike`, `soak`) meets documented gates.
