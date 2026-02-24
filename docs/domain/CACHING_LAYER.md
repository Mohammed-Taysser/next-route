# Caching Layer

## 1. Purpose

Define an API-focused caching strategy for the current Node phase to reduce DB load, stabilize latency, and preserve correctness.

## 2. Scope

Current phase: API-only cache usage.

In scope:

1. analytics aggregates (hub/store/order dashboard)
2. mostly-read lookup data (cities/areas/zones/hubs/reasons)
3. computed report snapshots (short-lived)
4. feedback list snapshots for moderation dashboard (`feedback:list:*`)

Out of scope:

1. transactional write paths (request accept, order transitions)
2. security-sensitive records that must always be strongly consistent
3. worker-side cache reads/writes (deferred)
4. queue-driven cache invalidation workers (deferred)

Reference specification:

- `docs/operations/SCRIPTS_ARCHIVE.md#2-mapping`

Related observability contract:

- `docs/operations/PERFORMANCE_MONITORING.md`
- `docs/domain/REPORTING_SYSTEM.md`

## 3. Design

1. Redis is used by API services through a shared API cache wrapper.
2. Cache key format:
   - `next-route:cache:v1:{namespace}:{scopeHash}`

3. Serialization:
   - JSON with stable field ordering from response DTO layer.

4. Access pattern:
   - cache-aside (read-through wrapper in API service layer).

## 4. TTL Policy

| Namespace   | Default TTL | Notes                                               |
| ----------- | ----------- | --------------------------------------------------- |
| `analytics` | `30s`       | frequent refresh; must invalidate on related writes |
| `lookup`    | `5m`        | infrequent updates                                  |
| `reports`   | `2m`        | expensive aggregates; supports short staleness      |
| `negative`  | `15s`       | avoid repeated misses for absent ids                |

Rules:

1. Never cache auth/permission checks.
2. Never cache mutable request/dispatch eligibility decisions.
3. For tenant-scoped APIs, keys must include tenant scope to prevent cross-tenant leakage.
4. Add jitter (`+/- 10%`) to TTL to reduce synchronized expiry.

## 5. Invalidation Strategy

Use write-triggered invalidation after successful transaction commit.

Invalidation examples:

1. order/request/trip mutations:
   - invalidate `analytics:*` keys for affected hub/store

2. store/price changes:
   - invalidate `lookup:store:*`, `analytics:store:*`, and report snapshots for store scope

3. zone/hub updates:
   - invalidate geo lookup namespaces

4. report generation:
   - write/update report cache by parameter hash and locale

5. feedback create/update/resolve:
   - invalidate `feedback:list:*` and `feedback:order:{orderId}:*` keys for affected scopes

Current phase rule:

1. invalidate directly from API mutation handlers after commit
2. do not enqueue separate cache invalidation jobs
3. do not require worker participation for cache correctness

Future optional pattern:

1. publish invalidation envelope via Redis pub/sub channel `cache:invalidate`
2. all API instances evict matching keys locally

## 6. Concurrency and Stampede Protection

1. Single-flight lock per key using Redis (`lock:cache:{key}` with short TTL).
2. If lock acquired:
   - compute and set cache

3. If lock not acquired:
   - wait briefly and retry cache read

4. For eligible read endpoints, support stale-while-revalidate window.

## 7. Failure Mode

If Redis/cache fails:

1. log warning with `requestId` and namespace
2. fall back to DB path
3. do not fail critical user request due to cache error

## 7.1 Fail-Fast Redis + Fail-Open Cache Policy

Keep cache behavior deterministic under Redis incidents:

1. Redis client should fail commands fast (no long hangs waiting for reconnect).
2. Cache wrapper should fail open on read and write paths:
   - read failure => DB/service fallback
   - set/invalidate failure => warning log + continue request path
3. Lock-required business operations (for example concurrency guards) must fail closed when Redis lock cannot be guaranteed.
4. Every cache degradation path must include structured logs (`namespace`, `cacheKey`, `requestId`, `correlationId`).

## 8. Error Codes

1. `CACHE_UNAVAILABLE`
2. `CACHE_INVALIDATION_FAILED`
3. `CACHE_DESERIALIZATION_FAILED`
4. `CACHE_VALUE_TOO_LARGE`

## 9. Metrics and Alerts

Track:

1. `cache_get_total{namespace,result}`
2. `cache_set_total{namespace,result}`
3. `cache_invalidation_total{namespace,result}`
4. `cache_latency_ms{operation}`
5. `cache_key_count{namespace}` (approximate)

Alert when:

1. cache get error rate > 2% for 5 minutes
2. hit rate drop > 25% from baseline for 15 minutes
3. invalidation failures > 1% for 5 minutes

## 10. Required Configuration

Required now (API-only):

1. `CACHE_ENABLED`
2. `CACHE_KEY_PREFIX`
3. `CACHE_DEFAULT_TTL_SECONDS`
4. `CACHE_ANALYTICS_TTL_SECONDS`
5. `CACHE_LOOKUP_TTL_SECONDS`
6. `CACHE_REPORTS_TTL_SECONDS`
7. `CACHE_NEGATIVE_TTL_SECONDS`
8. `CACHE_STALE_WHILE_REVALIDATE_SECONDS`
9. `CACHE_LOCK_TTL_MS`
10. `CACHE_MAX_VALUE_BYTES`

Reserved for later multi-instance invalidation mode:

1. `CACHE_INVALIDATION_CHANNEL`

## 11. Test Checklist

1. First request miss -> DB -> cache set.
2. Second request hit returns same contract payload.
3. API write mutation invalidates impacted keys in same request flow.
4. Parallel misses trigger one DB fetch (single-flight).
5. Cache outage falls back cleanly without 5xx for eligible endpoints.

## 12. Cache Wrapper Contract

1. Keep one shared cache wrapper with typed `get/set/del` helpers and namespace-aware key builders.
2. Parse failures and oversized payloads must return deterministic cache errors and fall back safely.
3. Write invalidation calls are executed only after successful DB commit.
4. Avoid endpoint-specific ad hoc Redis calls in controllers; use service-layer wrapper only.
