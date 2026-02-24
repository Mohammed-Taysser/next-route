# Performance Monitoring

## 1. Purpose

Define how the Node platform measures, exposes, and alerts on runtime performance:

1. API latency and throughput
2. queue and worker health
3. cache effectiveness
4. database pressure
5. socket delivery performance

Reference specification:

- `docs/operations/SCRIPTS_ARCHIVE.md#2-mapping`

Performance test execution and release gates:

- `docs/operations/PERFORMANCE_TESTING.md`

## 2. Scope

In scope:

1. Prometheus metrics endpoint and metric taxonomy
2. admin/operator performance summary endpoints
3. distributed trace correlation (`traceId`, `correlationId`, `requestId`)
4. alert thresholds tied to SLOs
5. incident triage workflow using metrics + traces + audit logs

Out of scope:

1. vendor-specific APM UI implementation details
2. auto-remediation scripts

Optional integration path:

1. APM vendor plugin bridge (for example New Relic/OpenTelemetry-compatible plugins) is allowed as long as request/trace correlation fields remain consistent with this contract.

## 3. Endpoints

Public/infrastructure:

1. `GET /api/v1/metrics/` (Prometheus scrape, service account/IP-restricted)
2. `GET /health` (liveness)
3. `GET /ready` (readiness)

Admin/operator:

1. `GET /api/v1/monitoring/performance/summary/`
2. `GET /api/v1/monitoring/performance/endpoints/`
3. `GET /api/v1/monitoring/performance/queues/`
4. `GET /api/v1/monitoring/performance/cache/`

## 3.1 Health Endpoint Response Contract

`GET /health` (liveness):

1. returns `200` when process is running and request loop is alive
2. does not block on DB/Redis checks
3. deterministic payload:
   - `status` (`ok`)
   - `service` (string)
   - `timestamp` (ISO8601)
   - `uptimeSec` (number)
   - `version` (app version)

`GET /ready` (readiness):

1. returns `200` when critical dependencies are ready
2. returns `503` with deterministic body when one or more dependencies are not ready
3. deterministic payload:
   - `status` (`ready` or `notReady`)
   - `service` (string)
   - `timestamp` (ISO8601)
   - `dependencies` object with `database`, `redis`, `queue` each as `up|down`
   - `checksDurationMs` (number)

## 4. Core Rules

1. every request must carry `requestId`; generated if absent.
2. response should include `X-Request-Id` and `X-API-Version`.
3. metrics endpoint should never expose secrets or PII.
4. performance summary endpoints are role-restricted (admin/operator/hub manager policy).
5. metrics collection must be non-blocking for business paths.
6. alert thresholds must map to `docs/operations/SLOS_AND_CAPACITY.md`.

## 5. Metric Families

1. API:
   - `http_request_total{route,method,statusCode}`
   - `http_request_duration_ms_bucket{route,method}`
   - `http_inflight_requests`

2. Queue/worker:
   - `queue_jobs_waiting{queue}`
   - `queue_jobs_active{queue}`
   - `queue_jobs_failed_total{queue,jobName}`
   - `queue_job_duration_ms_bucket{queue,jobName}`

3. Cache:
   - `cache_get_total{namespace,result}`
   - `cache_set_total{namespace,result}`
   - `cache_invalidation_total{namespace,result}`
   - `cache_latency_ms_bucket{operation}`

4. DB:
   - `db_query_duration_ms_bucket{operation}`
   - `db_pool_in_use`
   - `db_pool_wait_count_total`

5. Realtime:
   - `socket_connected_clients`
   - `socket_event_emit_total{eventName,result}`
   - `socket_event_fanout_duration_ms_bucket{eventName}`

## 6. Dashboards

Required dashboards:

1. API golden signals (latency, traffic, errors, saturation)
2. Dispatch/queue health
3. cache hit ratio + invalidation failures
4. DB and lock contention
5. feedback/loyalty/reporting business performance slices

## 7. Alerting Baseline

1. API 5xx > 1% for 5 minutes.
2. API p95 latency above SLO for 10 minutes.
3. queue delay > threshold (see SLO doc) for 5 minutes.
4. cache get error rate > 2% for 5 minutes.
5. websocket disconnect spikes > 5% for 10 minutes.
6. no metric ingestion from active service for 5 minutes.

## 8. Security and Access

1. protect `/metrics` with network policy or scrape token.
2. protect summary endpoints with RBAC.
3. never attach auth secrets to metric labels.
4. avoid high-cardinality labels (`userId`, raw `orderId`) in default metric streams.

## 9. Test Checklist

1. scrape endpoint returns valid Prometheus text.
2. request latency histogram changes after API traffic.
3. queue metrics reflect waiting/active/failed transitions.
4. cache hit/miss counters increment correctly.
5. unauthorized users cannot access performance summary endpoints.
6. summary endpoint returns deterministic shape under load.
