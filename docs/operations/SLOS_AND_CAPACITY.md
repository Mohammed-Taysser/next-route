# SLOs and Capacity Plan

Related docs:

1. `docs/domain/STATE_MACHINES.md`
2. `docs/operations/PERFORMANCE_MONITORING.md`
3. `docs/operations/PERFORMANCE_TESTING.md`

## 1. Service Objectives

## 1.1 API Availability

- SLO: 99.9% monthly availability for core APIs.

Core APIs:

- auth
- requests create/accept
- orders status updates
- trips end/reassign
- loyalty redeem/adjust
- feedback submit/resolve
- report query/export

## 1.2 API Latency

- `GET` endpoints: p95 < 300ms
- `POST/PATCH` business endpoints: p95 < 600ms
- request accept transaction: p95 < 800ms

## 1.3 Dispatch SLA

- time from request create to first rider offer: p95 < 5s
- accept processing time after rider action: p95 < 2s

## 1.4 Realtime SLA

- socket event fan-out delay: p95 < 1s

## 1.5 Audit Logging SLA

- critical audit write success rate: >= 99.99%
- audit write latency (inline): p95 < 120ms
- audit retry backlog drain time: < 5 minutes under normal load

## 1.6 Cache SLA

- cache get latency: p95 < 20ms
- analytics/lookup cache hit ratio: >= 70% under normal load
- cache invalidation success rate: >= 99.9%

## 1.7 Loyalty SLA

- loyalty redeem success latency: p95 < 500ms
- loyalty ledger write success rate: >= 99.99%

## 1.8 Feedback SLA

- feedback submission latency: p95 < 450ms
- feedback resolve latency: p95 < 500ms
- feedback escalation enqueue success rate: >= 99.9%

## 1.9 Performance Monitoring SLA

- metrics scrape availability: >= 99.95%
- performance summary endpoint latency: p95 < 400ms
- telemetry ingest delay (metrics/traces): p95 < 30s

## 1.10 Reporting SLA

- report query latency (online endpoints): p95 < 900ms
- async export completion time (<= 100k rows): p95 < 120s
- report export success rate: >= 99.5%

## 2. Capacity Starting Targets

- concurrent API users: 300
- concurrent websocket connections: 1500
- dispatch-request-dispatch jobs/min: 200
- trip location events/sec: 100

## 3. Scaling Model

1. API service:
   - stateless horizontal scaling

2. Worker service:
   - scale by queue depth and processing delay

3. Realtime service:
   - scale socket gateway independently
   - use Redis adapter for multi-instance Socket.IO

## 4. Alert Thresholds

1. API 5xx > 1% for 5 minutes
2. dispatch-request-dispatch queue delay > 15s for 5 minutes
3. accept lock timeout spikes above baseline
4. websocket disconnect rate > 5% in 10 minutes
5. audit write failures > 0.5% for 5 minutes
6. audit retry queue delay > 60s for 5 minutes
7. cache get error rate > 2% for 5 minutes
8. cache invalidation failures > 1% for 5 minutes
9. loyalty redeem failure spikes above baseline for 10 minutes
10. feedback submission/resolution failure spikes above baseline for 10 minutes
11. telemetry ingest gap (no metrics from active instance) for 5 minutes
12. report-export queue delay > 60s for 10 minutes
13. report export failure rate > 2% for 10 minutes

## 5. Capacity Validation Tests

1. Load test auth + orders list.
2. Concurrency test request accept with competing riders.
3. Socket soak test with sustained location events.
4. Queue stress test with burst request creation.
5. Audit write resilience test with forced DB/Redis transient errors.
6. Cache stampede test on hot analytics key under concurrent reads.
7. Loyalty concurrent redeem test against same account/reward.
8. Feedback duplicate-submit concurrency test on same `(orderId, userId)`.
9. Monitoring stress test validating metrics cardinality and scrape stability under peak traffic.
10. Report export load test for parallel `csv`/`xlsx` jobs with bounded memory usage.

Execution and pass/fail policy reference:

- `docs/operations/PERFORMANCE_TESTING.md`

## 6. Performance Test Governance

- PR: smoke profile on critical routes.
- Nightly: baseline profile with trend comparison.
- Pre-release: stress + spike + soak are mandatory cutover gates.

## 7. Review Cadence

- Review SLOs weekly in early rollout.
- Re-baseline after first production month.
