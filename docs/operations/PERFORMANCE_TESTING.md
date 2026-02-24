# Performance Testing

## 1. Purpose

Define the performance test contract for the Node platform so every release is validated with the same workload model, thresholds, and pass/fail criteria.

This complements `docs/operations/PERFORMANCE_MONITORING.md` (runtime observability) and `docs/operations/SLOS_AND_CAPACITY.md` (target service levels).

## 2. Scope

In scope:

1. HTTP API load, stress, spike, and soak tests.
2. Queue/worker throughput and delay validation.
3. Socket fan-out and sustained connection validation.
4. Concurrency race validation on critical business flows.
5. Release gates and CI execution cadence.

Out of scope:

1. Frontend rendering benchmarks.
2. Infrastructure vendor benchmarking outside application behavior.

## 3. Test Environments

1. `local`:
   - short smoke checks only
   - developer feedback before opening PR

2. `staging`:
   - baseline load tests and nightly suites
   - data shape close to production

3. `preProd`:
   - final stress/soak before production cutover
   - production-like topology and scaling

Environment rules:

1. lock test environment config during a test run.
2. avoid unrelated deployments during scheduled suites.
3. always record commit SHA and config snapshot with test output.

## 4. Tooling

Primary tools:

1. `k6` for HTTP scenarios and thresholds.
2. `Artillery` for socket/connections soak tests (optional if k6 websocket coverage is sufficient).
3. `prometheus` + `grafana` for runtime correlation during test windows.
4. deterministic gate evaluation based on this doc thresholds and `docs/operations/TEST_STRATEGY.md`.

## 5. Data Profile (Seed Baseline)

Use deterministic seed data before baseline/stress/soak tests:

1. hubs: >= 10
2. stores: >= 200
3. riders: >= 800 (mix of available/onTrip/offline)
4. active orders: >= 3000
5. open requests: >= 200
6. loyalty accounts: >= 2000
7. feedback records: >= 10000

Reference: `docs/domain/SEEDING.md`.

## 6. Workload Profiles

## 6.1 `smoke`

Goal:

- validate script correctness and endpoint readiness.

Profile:

- duration: 2-5 minutes
- virtual users: low fixed load

Gate:

- no unexpected non-2xx/4xx-domain errors
- no fatal test script failure

## 6.2 `baseline`

Goal:

- validate normal expected traffic levels against SLO targets.

Profile:

- duration: 20-30 minutes
- steady traffic with realistic endpoint mix

Gate:

- meets SLO thresholds from `docs/operations/SLOS_AND_CAPACITY.md`

## 6.3 `stress`

Goal:

- identify degradation behavior beyond normal load.

Profile:

- ramp to 150-200% of baseline load
- duration: 15-20 minutes

Gate:

- controlled degradation (no cascading failures)
- queue delay and error rates remain bounded by stress policy

## 6.4 `spike`

Goal:

- validate sudden traffic jumps and recovery.

Profile:

- rapid increase (for example 5x in under 1 minute), hold, then drop

Gate:

- service recovers to baseline error/latency within defined recovery window

## 6.5 `soak`

Goal:

- detect memory leaks, connection leaks, and slow backlog growth.

Profile:

- 4-8 hours at baseline-like load

Gate:

- stable memory/CPU trend
- no unbounded queue growth
- no progressive latency drift

## 7. Mandatory Scenario Set

1. auth:
   - login + refresh token path under sustained load

2. reads:
   - orders listing with filters and pagination
   - riders/stores lookup paths with cache enabled

3. writes:
   - request create path
   - order status transition path

4. critical concurrency:
   - request accept race (2+ riders competing)
   - loyalty redeem concurrency for same account/reward
   - feedback duplicate-submit protection on same `(orderId, userId)`

5. queue and workers:
   - request dispatch queue throughput and delay
   - report-export queue throughput for `csv` and `xlsx`

6. realtime:
   - trip location ingest and fan-out
   - dashboard updates fan-out under sustained connection count

7. monitoring:
   - `/api/v1/metrics/` scrape stability during peak load
   - monitoring summary endpoints under bounded query windows

## 8. Baseline Release Gates

Apply these to `baseline` and `preProd` runs unless a release note explicitly approves temporary exceptions:

1. API `GET` p95 latency < 300ms.
2. API `POST/PATCH` p95 latency < 600ms.
3. request accept path p95 latency < 800ms.
4. API error rate < 1%.
5. websocket fan-out p95 < 1s.
6. queue delay within SLO thresholds.
7. cache hit ratio >= 70% on targeted cached endpoints.
8. no critical business invariant breaks:

- no double-accept
- no negative loyalty balance
- no invalid state transition leakage

## 9. Execution Cadence

1. PR pipeline:
   - run `smoke` profile on critical endpoints.

2. nightly:
   - run `baseline` profile and publish trend comparison against last 7 runs.

3. pre-release:
   - run `stress` + `spike` + `soak`.
   - release blocked until gates pass or waiver is approved and logged.

## 10. Artifacts and Reporting

Each run must persist:

1. test profile metadata:
   - environment
   - commit SHA
   - start/end timestamps
   - dataset profile version

2. result artifacts:
   - raw tool output
   - summarized latency/error/throughput table
   - pass/fail gate table

3. observability snapshots:
   - top endpoint latency chart
   - queue depth/delay chart
   - websocket connection/error chart

4. incident pointers when failed:
   - linked logs/traces/audit samples via `requestId`/`correlationId`

## 11. Failure Handling

When gates fail:

1. classify by category:
   - API latency
   - error rate
   - queue delay
   - socket fan-out
   - business invariant regression

2. open an issue with:
   - reproducible profile
   - failing scenario
   - exact threshold delta
   - suspected bottleneck

3. re-run only after mitigation is merged and environment noise is controlled.

4. block production rollout for any unresolved critical gate failure.

## 12. References

- `docs/operations/SLOS_AND_CAPACITY.md`
- `docs/operations/PERFORMANCE_MONITORING.md`
- `docs/operations/TEST_STRATEGY.md`
- `docs/operations/DEPLOYMENT_RUNBOOK.md`
- `docs/operations/TROUBLESHOOTING.md`
