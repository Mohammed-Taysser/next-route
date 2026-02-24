# Troubleshooting

## 1. Scope

This runbook covers:

1. Platform failures (API/DB/Redis/worker/socket).
2. Event delivery issues (queue + websocket).
3. Business errors from `docs/reference/ERROR_CATALOG.md`.

Use this with:

- `docs/contracts/EVENT_CONTRACTS.md`
- `docs/reference/ERROR_CATALOG.md`
- `docs/domain/AUDIT_LOGGING.md`
- `docs/operations/DEPLOYMENT_RUNBOOK.md`
- `docs/operations/PERFORMANCE_TESTING.md`
- `docs/operations/DEVOPS.md`
- `docs/operations/BACKUP_AND_RECOVERY.md`
- `docs/operations/SSL_CONFIGURATION.md`

## 2. First 5 Minutes (Fast Triage)

1. Confirm impact:
   - Is the issue global or one hub/store/rider only?
   - Is it read-path only, write-path only, or realtime only?

2. Capture identifiers:
   - `requestId`, `tripId`, `orderId`, `riderId`, `auditId`
   - `feedbackId`
   - `reportJobId`
   - `correlationId` from logs/events if present

3. Check service health:
   - API `/health`
   - Redis connectivity
   - worker process status
   - DB connection and lock pressure

4. Check queue and socket:
   - queue backlog and stalled jobs
   - websocket room join and emit success logs

5. Check business error code:
   - map exact `code` to the playbook in section 7

## 3. Correlation-First Debugging

Use `correlationId` and `requestId` end-to-end:

1. API request logs
2. queue job payload/enqueue/dequeue logs
3. worker handler logs
4. socket emit logs
5. audit log records

If correlation is missing:

1. verify request-context middleware order
2. verify event envelope propagation
3. verify worker logger context binding

## 4. Platform Failures

## 4.1 API Does Not Start

Symptoms:

- process exits on boot
- config validation error

Checks:

1. verify env in `docs/operations/ENV_AND_CONFIG.md`
2. verify `DATABASE_URL`, `REDIS_URL`, `API_PREFIX`, `API_VERSION`, `API_VERSION_HEADER_NAME`
3. verify stage selection (`APP_STAGE`/`NODE_ENV`) and expected `.env.{stage}` files exist.

Fix:

1. run with minimal valid `.env`
2. validate `dotenv-flow` load order and file precedence for current stage.
3. add optional keys gradually

## 4.2 Database Connection or Migration Errors

Symptoms:

- timeout connecting to Postgres
- migration failures

Checks:

1. Postgres is reachable
2. credentials and DB name are correct
3. PostGIS extension exists

Fix:

```sql
CREATE EXTENSION IF NOT EXISTS postgis;
```

## 4.3 Redis/Queue Not Processing Jobs

Symptoms:

- jobs stuck in waiting/stalled
- no worker consumption logs

Checks:

1. worker process is running
2. `QUEUE_PREFIX` matches across API/worker
3. `REDIS_URL` is identical across services

Fix:

1. restart workers
2. inspect dead-letter/stalled job reasons before retry
3. validate queue names from `docs/contracts/EVENT_CONTRACTS.md`

## 4.4 Queue Running in Unexpected Inline Mode

Symptoms:

- jobs execute inside API process instead of worker queue
- expected queue depth remains zero during active traffic

Checks:

1. `REDIS_ENABLE` and Redis readiness status
2. `QUEUE_INLINE_FALLBACK_ENABLED` value
3. per-queue flags (`QUEUE_DISPATCH_REQUEST_ENABLED`, `QUEUE_REPORT_EXPORT_ENABLED`)
4. startup logs indicating effective queue execution mode (`redis` vs `inline`)

Fix:

1. restore Redis connectivity if queue mode is intended
2. disable inline fallback for queue-required paths when strict async behavior is required
3. align API and worker env values to avoid mixed-mode execution

## 4.5 BigInt Serialization Error on JSON Response

Symptoms:

- endpoint returns HTTP 500
- log contains:
  - `TypeError: Do not know how to serialize a BigInt`
  - stack includes `express/lib/response.js` and `res.json(...)`

Checks:

1. verify global JSON replacer is configured in `src/app.ts`
2. confirm response payload includes DB ids/fields typed as `BigInt`
3. confirm custom serializer/middleware is not bypassing Express replacer path

Fix:

1. set global replacer:

```ts
app.set('json replacer', (_key, value) =>
  typeof value === 'bigint' ? value.toString() : value
);
```

2. restart API process after config/code change
3. ensure clients accept id fields as strings

## 5. Event Troubleshooting (Queue + Socket)

## 5.1 `dispatch-request-dispatch` job not producing offers

Checks:

1. dispatch request status is `pending`
2. eligible riders exist (`isAvailable=true`, `onTrip=false`, same hub)
3. job payload has valid `dispatchRequestId`, `hubId`, `offerTtlSeconds`
4. worker logs show dequeue + handler start

Fix:

1. requeue with same `jobId` strategy
2. verify rider queue integrity and reindex if needed
3. verify worker lock/idempotency guards

## 5.2 `dispatchRequest.offered` not received by rider

Checks:

1. rider socket connected and authenticated
2. rider joined room `rider:{riderId}`
3. event payload validated against `docs/contracts/EVENT_CONTRACTS.md`

Fix:

1. repair room join logic on connect/reconnect
2. add emit success/failure logs with `correlationId`
3. throttle retries to avoid duplicate offer floods

## 5.3 `dispatchRequest.accepted` conflicts or duplicates

Symptoms:

- frequent `DISPATCH_REQUEST_ALREADY_ACCEPTED`
- intermittent `DISPATCH_LOCK_TIMEOUT`

Checks:

1. Redis lock key `lock:dispatchRequest:{id}:accept` used consistently
2. DB transaction includes row lock (`FOR UPDATE`)
3. status recheck is inside transaction

Fix:

1. increase lock TTL only if processing time truly exceeds current TTL
2. keep accept endpoint idempotent
3. return deterministic error codes for duplicate calls

## 5.4 `dispatchRequest.expired` emitted too early or too late

Checks:

1. TTL source is `DISPATCH_REQUEST_OFFER_TTL_SECONDS`
2. worker clock and API clock are synchronized (NTP)
3. retry cycle uses configured `maxAttempts`

Fix:

1. unify TTL source and conversion units
2. instrument offer timestamp and expire decision timestamp
3. add tests for boundary timing (+/-1s)

## 5.5 `trip.location.updated` missing

Checks:

1. rider has active trip and socket auth is valid
2. payload includes valid `tripId`, `latitude`, `longitude`
3. server persisted location and emitted to `trip:{tripId}`

Fix:

1. reject invalid payload with explicit validation errors
2. log and drop out-of-order/invalid points
3. add reconnect replay strategy if required by client UX

## 5.6 `orders.statistics.updated` stale or delayed

Checks:

1. producer job/trigger frequency
2. socket fan-out latency
3. Redis adapter health (multi-instance)

Fix:

1. reduce expensive DB aggregation path
2. cache aggregate snapshots with clear invalidation
3. emit diff-based updates instead of full payload where possible

## 5.7 `audit.log.created` missing for critical actions

Checks:

1. `AUDIT_ENABLED=true`
2. strict mode enabled for critical mutations
3. `auditLog` table exists and writes succeed
4. retry queue `audit-log-write` is draining

Fix:

1. enforce audit write inside mutation transaction
2. restore correlation propagation to audit writer
3. alert on `audit_write_total{result=\"failure\"}`

## 6. Core Business Scenarios

## 6.1 Dispatch request accept race

Symptoms:

- two riders claim one dispatch request
- random `409` on valid accept attempts

Fix checklist:

1. lock + transaction + recheck status
2. enforce one winner and deterministic loser codes
3. verify queue turn updates after winner assignment

## 6.2 Rider queue corruption (`turn` gaps/duplicates)

Symptoms:

- riders skipped in offers
- duplicate `turn` values

Fix checklist:

1. transaction-wrap all queue mutations
2. keep unique partial index `(hubId, turn)` where `turn IS NOT NULL`
3. run hub reindex repair job

## 6.3 Export failures (`json|csv|xlsx`)

Symptoms:

- `UNSUPPORTED_EXPORT_FORMAT`
- empty/corrupt downloads

Fix checklist:

1. central query param validation for `format`
2. stable column mapping across formats
3. stream large exports to avoid memory spikes
4. verify async report job status path for large exports (`queued -> processing -> ready|failed`)

## 7. Business Error Playbook

Use this table when API returns domain errors.

| Code                                 | Typical Cause                                      | Immediate Checks                                       | Fix                                                          |
| ------------------------------------ | -------------------------------------------------- | ------------------------------------------------------ | ------------------------------------------------------------ |
| `DISPATCH_REQUEST_ALREADY_ACCEPTED`  | second rider accepted after winner                 | dispatch request status/timestamps, lock logs          | keep idempotent accept, return existing winner context       |
| `DISPATCH_REQUEST_OFFER_EXPIRED`     | accept after TTL window                            | offer time, TTL config, clock drift                    | sync clocks, enforce single TTL source                       |
| `DISPATCH_REQUEST_NOT_PENDING`       | dispatch request in invalid status                 | dispatch request current state                         | block transition with clear message                          |
| `RIDER_NOT_ELIGIBLE`                 | rider not in allowed state/hub                     | rider `isAvailable`, `onTrip`, hub match               | repair eligibility checks and scope filters                  |
| `NO_ELIGIBLE_RIDERS`                 | empty candidate pool                               | queue state, rider availability                        | verify queue updater and fallback strategy                   |
| `DISPATCH_LOCK_TIMEOUT`              | lock contention / slow tx                          | lock wait time, long tx logs                           | shorten critical section, tune lock TTL                      |
| `INVALID_STATE_TRANSITION`           | illegal order/trip transition                      | current state vs requested state                       | enforce state machine guards                                 |
| `RETURN_REASON_REQUIRED`             | returned state without reason                      | payload validation logs                                | require reason in schema                                     |
| `ORDER_NOT_RETURNED`                 | confirm-return called on wrong state               | latest order status/log                                | block endpoint unless returned                               |
| `ORDER_ALREADY_RETURN_CONFIRMED`     | repeated confirm-return                            | order confirmation flag/log                            | make endpoint idempotent                                     |
| `TRIP_HAS_ACTIVE_ORDERS`             | end trip while open orders remain                  | trip orders statuses                                   | complete/reassign before ending trip                         |
| `TRIP_ALREADY_ENDED`                 | duplicate end call                                 | trip status/ended timestamp                            | return deterministic idempotent response                     |
| `REASSIGN_TARGET_RIDER_NOT_ON_TRIP`  | invalid reassignment target                        | target rider trip flags                                | validate target rider before mutation                        |
| `INVOICE_ALREADY_EXISTS_FOR_PERIOD`  | duplicate store-month-year invoice                 | unique key lookup                                      | enforce uniqueness and idempotent create                     |
| `ORDER_NOT_DELIVERED`                | non-delivered order in invoice                     | order status set                                       | filter eligible orders only                                  |
| `ORDER_ALREADY_INVOICED`             | duplicate invoice linkage                          | invoice-order relation lookup                          | exclude already linked orders                                |
| `INVOICE_CALC_INPUT_INVALID`         | malformed calc payload                             | payload schema errors                                  | strict request validation                                    |
| `REPORT_WINDOW_INVALID`              | invalid date range (`fromDate > toDate`)           | report query params and parsed dates                   | enforce centralized report window validator                  |
| `REPORT_RANGE_TOO_LARGE`             | requested range exceeds policy max                 | `REPORTS_MAX_WINDOW_DAYS` and request range            | clamp/reject range with deterministic error                  |
| `REPORT_TYPE_UNSUPPORTED`            | unsupported report type for async export           | `reportType` in payload and enum map                   | validate enum and return supported choices                   |
| `REPORT_JOB_NOT_FOUND`               | unknown report export job id                       | `reportJobId` lookup and scope filters                 | return 404 and verify job retention window                   |
| `REPORT_JOB_NOT_READY`               | download requested before job completion           | job status in DB and worker progress                   | poll status endpoint until `ready`                           |
| `REPORT_JOB_FAILED`                  | worker failed to build report artifact             | worker logs, query timeout/memory, errorCode           | fix root cause and recreate job                              |
| `REPORT_QUERY_TIMEOUT`               | heavy aggregation timed out                        | DB execution plan, filters, timeout config             | optimize indexes/filters and retry job                       |
| `PRICE_LIST_NOT_FOUND`               | store pricing missing                              | store -> price list relation                           | seed/fix pricing data                                        |
| `PRICE_ADJUSTMENT_INVALID_RANGE`     | invalid value/valueType combo                      | payload values and min/max                             | normalize validation rules                                   |
| `INVALID_MOBILE_NO`                  | mobile format invalid                              | normalized value vs E.164                              | normalize then validate `mobileNo`                           |
| `SOCIAL_PROVIDER_NOT_SUPPORTED`      | unsupported provider in route                      | provider path param                                    | enforce allowlist `google, facebook, github`                 |
| `SOCIAL_TOKEN_INVALID`               | invalid/expired provider token                     | token verification logs, provider response             | refresh provider token and validate audience/issuer          |
| `SOCIAL_STATE_INVALID`               | callback state mismatch/expired                    | state cache entry and TTL                              | regenerate state and retry login flow                        |
| `SOCIAL_EMAIL_NOT_VERIFIED`          | provider email unverified                          | provider profile fields                                | block auto-link and require verified email path              |
| `SOCIAL_ACCOUNT_CONFLICT`            | provider identity linked to different user         | social identity mapping table                          | require explicit account-linking resolution                  |
| `SOCIAL_CALLBACK_FAILED`             | provider code exchange failed                      | callback query params, provider API response           | validate redirect URI and code exchange config               |
| `MFA_REQUIRED`                       | second factor required after primary auth          | login response flags (`requiresMfa`, `mfaToken`)       | continue with `/mfa/verify` or `/mfa/recovery`               |
| `MFA_CHALLENGE_INVALID`              | malformed or unknown challenge token               | challenge cache/token lookup                           | re-initiate login or challenge flow                          |
| `MFA_CHALLENGE_EXPIRED`              | challenge token exceeded TTL                       | challenge issue time + TTL config                      | issue new challenge and retry verification                   |
| `MFA_OTP_INVALID`                    | incorrect TOTP code                                | OTP value, TOTP window, clock skew                     | sync server clock and retry within attempt limit             |
| `MFA_RECOVERY_CODE_INVALID`          | invalid or already-consumed recovery code          | recovery code hash lookup/consumed flag                | regenerate recovery codes after successful auth              |
| `MFA_ALREADY_ENABLED`                | enroll start/verify called when already enabled    | user MFA status flag                                   | return idempotent guidance and use rotate/disable paths      |
| `MFA_NOT_ENABLED`                    | disable/rotate called without enabled MFA          | user MFA status flag                                   | complete enrollment first                                    |
| `MFA_ENROLLMENT_NOT_VERIFIED`        | enrollment started but verify step failed/missing  | pending enrollment state + OTP verify                  | restart enrollment and verify OTP                            |
| `AUTH_SESSION_NOT_FOUND`             | unknown session id in revoke request               | session lookup by `authSessionId` and owner            | refresh session list and retry with valid id                 |
| `AUTH_SESSION_ALREADY_REVOKED`       | repeated revoke call on same session               | revoked timestamp and status                           | treat as idempotent success or return deterministic response |
| `AUTH_SESSION_REVOKE_FORBIDDEN`      | user attempts to revoke session not owned by them  | `userId` vs session owner check                        | enforce self-session scoping on endpoint/service             |
| `AUTH_SESSION_LIMIT_EXCEEDED`        | user exceeded max active sessions                  | active session count and configured limit              | revoke oldest sessions or increase configured limit          |
| `SWITCH_USER_FORBIDDEN`              | actor role not allowed to impersonate              | actor role, route guard, policy flags                  | enforce `SUPER_ADMIN` only and deny all other roles          |
| `SWITCH_USER_TARGET_NOT_FOUND`       | target user id does not exist or filtered by scope | target user lookup, soft-delete/tenant scope filters   | validate target existence and return deterministic 404       |
| `SWITCH_USER_REASON_REQUIRED`        | switch request without valid reason payload        | request body, min length policy, serializer validation | require non-empty reason and reject before token issuance    |
| `API_VERSION_UNSUPPORTED`            | requested version is not in supported allowlist    | header value/path version and `API_SUPPORTED_VERSIONS` | use supported version or roll out new version first          |
| `API_VERSION_HEADER_INVALID`         | malformed version header value                     | raw header and parser logs                             | send canonical format (example: `v1`)                        |
| `API_VERSION_REQUIRED`               | strict mode enabled and header omitted             | `API_VERSION_STRICT` and request headers               | include `X-API-Version` in all API requests                  |
| `API_VERSION_MISMATCH`               | header version differs from path version           | header value vs `/api/{version}` segment               | align header and path to same version                        |
| `CACHE_UNAVAILABLE`                  | Redis/cache dependency unavailable                 | Redis ping, timeout/errors, fallback logs              | use DB fallback path and restore cache connectivity          |
| `CACHE_INVALIDATION_FAILED`          | key eviction publish/delete failed                 | invalidation logs and Redis pub/sub state              | retry invalidation and validate key namespaces               |
| `CACHE_DESERIALIZATION_FAILED`       | corrupt/incompatible cached payload                | serializer version + key version                       | evict key and rebuild with current schema                    |
| `CACHE_VALUE_TOO_LARGE`              | serialized payload exceeds allowed bytes           | payload size metric + key namespace                    | reduce payload fields or lower TTL scope                     |
| `LOYALTY_DISABLED`                   | loyalty feature flag disabled                      | `LOYALTY_ENABLED` and route guards                     | enable flag or hide client feature                           |
| `LOYALTY_ACCOUNT_NOT_FOUND`          | account missing for authenticated user             | loyalty account bootstrap/create-on-first-use path     | create account lazily and retry                              |
| `LOYALTY_REWARD_NOT_FOUND`           | reward id invalid/removed                          | reward lookup and active catalog cache                 | refresh reward catalog and retry                             |
| `LOYALTY_REWARD_INACTIVE`            | reward out of window or disabled                   | reward active flag + starts/ends timestamps            | update reward schedule/status                                |
| `LOYALTY_POINTS_INSUFFICIENT`        | redeem requested above balance                     | current balance, points cost, concurrency logs         | recompute balance in tx and return deterministic 409/422     |
| `LOYALTY_ADJUSTMENT_INVALID`         | admin adjust out of allowed bounds                 | `LOYALTY_ADJUST_MAX_ABS_POINTS`, payload sign/range    | clamp/validate and retry                                     |
| `LOYALTY_IDEMPOTENCY_CONFLICT`       | same idempotency key with different payload        | idempotency record body hash                           | reuse original result or new key                             |
| `LOYALTY_NEGATIVE_BALANCE_BLOCKED`   | operation would push balance below zero            | ledger before/after math + row lock logs               | reject mutation and investigate competing redeems            |
| `FEEDBACK_DISABLED`                  | feedback feature flag disabled                     | `FEEDBACK_ENABLED` and route guards                    | enable flag or hide feedback UI paths                        |
| `FEEDBACK_NOT_FOUND`                 | feedback id not found or scoped out                | feedback lookup by `feedbackId`, owner/scope filters   | re-query with valid id and scope                             |
| `FEEDBACK_ALREADY_SUBMITTED`         | duplicate feedback for same order/user             | unique `(orderId,userId)` check and existing row       | return existing feedback or edit existing row                |
| `FEEDBACK_ORDER_NOT_ELIGIBLE`        | feedback attempted for non-completed order         | order status and ownership checks                      | enforce eligible statuses and retry when eligible            |
| `FEEDBACK_EDIT_WINDOW_EXPIRED`       | update attempted after edit window                 | `createdAt` vs `FEEDBACK_EDIT_WINDOW_MINUTES`          | deny update and guide user to support path                   |
| `FEEDBACK_RATING_OUT_OF_RANGE`       | rating outside allowed bounds                      | payload rating and `FEEDBACK_RATING_MIN/MAX`           | clamp/validate in serializer and retry                       |
| `FEEDBACK_RESOLUTION_FORBIDDEN`      | non-privileged actor resolving feedback            | role/scope checks from RBAC matrix                     | enforce moderation roles and object scope                    |
| `FEEDBACK_RESOLUTION_ALREADY_CLOSED` | resolve called on closed feedback                  | current status and resolution history                  | treat as idempotent or reject with deterministic response    |
| `METRICS_DISABLED`                   | metrics feature disabled by config                 | `METRICS_ENABLED` and route registration               | enable metrics or disable scrape target                      |
| `METRICS_SCRAPE_FORBIDDEN`           | scrape endpoint blocked by network/token guard     | scrape token/header, IP allowlist, ingress policy      | align Prometheus auth and ingress rules                      |
| `PERFORMANCE_WINDOW_INVALID`         | unsupported query window for summary endpoint      | `windowMinutes` and max-window config                  | clamp or reject invalid window consistently                  |
| `PERFORMANCE_SUMMARY_UNAVAILABLE`    | aggregator store unavailable/degraded              | Redis/TSDB connectivity and timeout logs               | restore dependency and fallback to degraded response         |
| `PERFORMANCE_QUERY_TIMEOUT`          | monitoring query exceeded timeout budget           | query complexity and backend latency                   | reduce cardinality/window and tune query indexes             |
| `AUDIT_WRITE_FAILED`                 | audit insert failed on strict action               | DB errors, writer exceptions                           | fail closed and recover audit path first                     |
| `AUDIT_CONTEXT_MISSING`              | missing request/correlation context                | middleware/logger context                              | restore context propagation chain                            |
| `AUDIT_REDACTION_FAILED`             | redaction pipeline bug                             | serializer/redaction logs                              | patch allowlist redaction rules                              |
| `AUDIT_EXPORT_FORBIDDEN`             | unauthorized audit export                          | role/scope policy                                      | enforce RBAC matrix and scoped access                        |

## 8. Auth/Scope/Versioning Issues

## 8.1 Authorization scope leaks

Checks:

1. role checks from `docs/contracts/RBAC_MATRIX.md`
2. object-level query filters by hub/store/brand

Fix:

1. deny by default, allow explicitly
2. add integration tests per role + scope

## 8.2 Versioning mismatch

Checks:

1. all routes mounted under configured version path (`/api/v1` by default).
2. request header `X-API-Version` (or configured header name) is present when strict mode is enabled.
3. header version and URL path version match when both are provided.
4. OpenAPI version contract matches implementation behavior.
5. `API_SUPPORTED_VERSIONS` includes the requested version.

Fix:

1. enforce version resolver precedence from `docs/contracts/API_VERSIONING.md`.
2. normalize and validate incoming version header format.
3. return deterministic version errors (`API_VERSION_REQUIRED`, `API_VERSION_UNSUPPORTED`, `API_VERSION_MISMATCH`).
4. always return `X-API-Version` response header for resolved version.
5. include backend build header (`X-Backend-Build-Sha`) when build metadata is available.

## 8.3 Localization not applied

Checks:

1. `I18N_ENABLED=true`
2. locale override header (`X-Locale`) or `Accept-Language` arrives
3. locale resolver runs before handlers
4. authenticated user locale preference exists when request headers are absent

Fix:

1. fallback locale `en`
2. verify priority order (`X-Locale` -> `Accept-Language` -> query `lang` -> profile locale -> default)
3. add test for `X-Locale: ar` and `Accept-Language: ar`

## 8.4 Social Login Fails

Checks:

1. provider route param is one of `google|facebook|github`
2. provider client id/secret/redirect URI env vars are configured
3. callback URI in provider console exactly matches API callback
4. state validation cache entry exists and is not expired
5. provider token audience matches configured client id

Fix:

1. verify OAuth env values from `docs/operations/ENV_AND_CONFIG.md`
2. verify social flow contract from `docs/domain/AUTH_AND_IDENTITY.md`
3. rotate invalid client secret and re-test callback/exchange endpoints

## 8.5 MFA Fails

Checks:

1. `MFA_ENABLED=true` and challenge TTL configured.
2. login response contains `requiresMfa=true` and valid `mfaToken`.
3. server clock sync (NTP) is healthy for TOTP window checks.
4. user has completed MFA enrollment verify step.
5. recovery code is unused and not expired/rotated.

Fix:

1. verify MFA env values from `docs/operations/ENV_AND_CONFIG.md`.
2. verify MFA contract from `docs/domain/AUTH_AND_IDENTITY.md`.
3. issue new MFA challenge and retry verify/recovery.

## 8.6 Logged Device Tracking Fails

Checks:

1. `DEVICE_TRACKING_ENABLED=true`.
2. login/social/MFA success path writes `authSessionId`.
3. refresh flow rejects revoked sessions.
4. `GET /auth/devices` uses authenticated user scope only.

Fix:

1. verify device tracking env values from `docs/operations/ENV_AND_CONFIG.md`.
2. verify contract from `docs/domain/AUTH_AND_IDENTITY.md`.
3. revalidate ownership check for revoke endpoints.

## 8.7 Cache Layer Fails or Returns Stale Data

Checks:

1. `CACHE_ENABLED=true` and `REDIS_URL` reachable.
2. cache TTL config by namespace is loaded.
3. mutation paths trigger invalidation after commit.
4. fallback-to-DB path is active when cache read fails.

Fix:

1. verify cache env values from `docs/operations/ENV_AND_CONFIG.md`.
2. verify rules from `docs/domain/CACHING_LAYER.md`.
3. rotate cache key prefix/version if schema shape changed.

## 8.8 Super Admin `switch-user` Fails

Checks:

1. caller role is `SUPER_ADMIN`.
2. endpoint policy flags are enabled (`SWITCH_USER_ENABLED`, reason policy if required).
3. payload includes `targetUserId` and non-empty `reason`.
4. target user exists and is allowed by tenant/scope policy.
5. audit log write succeeds with `actorUserId`, `impersonatedUserId`, and `reason`.

Fix:

1. verify RBAC and impersonation decision from `docs/contracts/RBAC_MATRIX.md` and `docs/architecture/IMPLEMENTATION_DECISIONS.md`.
2. enforce request validation before auth token minting.
3. deny cross-tenant impersonation unless explicitly enabled by multi-tenant policy.
4. fail closed when audit write fails for switch-user action.

## 8.9 Loyalty Flows Fail

Checks:

1. `LOYALTY_ENABLED=true` and redemption flag is configured as expected.
2. loyalty account exists for current user and ledger writes are succeeding.
3. reward is active (`isActive=true`) and within start/end time window.
4. redeem path runs under transaction lock and enforces non-negative balance.

Fix:

1. verify loyalty env values from `docs/operations/ENV_AND_CONFIG.md`.
2. verify loyalty contract from `docs/domain/LOYALTY_PROGRAM.md`.
3. clear stale reward cache and retry redeem flow.

## 8.10 Customer Feedback Flows Fail

Checks:

1. `FEEDBACK_ENABLED=true` and rating/edit-window env values are loaded.
2. feedback submission is tied to eligible order status and authenticated owner scope.
3. unique `(orderId,userId)` policy is enforced and conflict responses are deterministic.
4. low-rating submissions enqueue `feedback-escalate` when threshold is met.
5. resolve endpoint role checks follow `docs/contracts/RBAC_MATRIX.md`.

Fix:

1. verify feedback env values from `docs/operations/ENV_AND_CONFIG.md`.
2. verify feedback contract from `docs/domain/CUSTOMER_FEEDBACK_SYSTEM.md`.
3. verify queue/event payloads from `docs/contracts/EVENT_CONTRACTS.md`.
4. replay failed moderation transitions with audit correlation checks.

## 8.11 Performance Monitoring Fails or Is Blind

Checks:

1. `METRICS_ENABLED=true` and metrics route is registered at configured path.
2. Prometheus can scrape endpoint (network, token, TLS, ingress path).
3. trace exporter endpoint is reachable when `TRACING_ENABLED=true`.
4. monitoring summary endpoints enforce RBAC and return bounded windows.
5. metric cardinality is controlled (no `userId`/raw IDs as labels).

Fix:

1. verify monitoring env values from `docs/operations/ENV_AND_CONFIG.md`.
2. verify contracts from `docs/operations/PERFORMANCE_MONITORING.md`.
3. validate scrape target config and relabel rules in monitoring stack.
4. reduce query window/label dimensions for heavy summary endpoints.

## 8.12 Reporting System Fails

Checks:

1. `REPORTS_ENABLED=true` and report window configs are loaded.
2. report filters (`fromDate`, `toDate`, scope ids) pass validation and scope checks.
3. `report-export` queue is healthy and worker concurrency is within expected range.
4. export artifacts are written to configured temp/storage path with retention policy.
5. async status flow follows `queued -> processing -> ready|failed`.

Fix:

1. verify reporting env values from `docs/operations/ENV_AND_CONFIG.md`.
2. verify contract from `docs/domain/REPORTING_SYSTEM.md`.
3. inspect `report-export` worker logs with `reportJobId` correlation.
4. reduce report range or split large exports for heavy datasets.

## 8.13 Performance Test Suite Fails

Checks:

1. workload profile matches declared target (`smoke|baseline|stress|spike|soak`) and not a mixed custom run.
2. seed profile matches expected dataset scale from `docs/operations/PERFORMANCE_TESTING.md`.
3. no concurrent deployment/config change occurred during run window.
4. gate thresholds are loaded from the approved release profile and `docs/operations/SLOS_AND_CAPACITY.md`.
5. infrastructure saturation (CPU/memory/network) is not masking application regressions.

Fix:

1. rerun failed scenario in an isolated window with same commit/config and verify reproducibility.
2. compare current run against last passing baseline to detect regression dimension (latency, error rate, queue delay, fan-out).
3. inspect endpoint/queue hotspots with metrics + trace correlation (`requestId`, `correlationId`).
4. tune bottleneck (index/query/cache/worker concurrency) and rerun only the affected profile.
5. block release if critical gates still fail after mitigation.

## 8.14 CI/CD or Deployment Workflow Fails

Checks:

1. latest GitHub Actions run status and failing job/step logs (`ci` or `deploy` workflow).
2. image tag/digest exists in registry and matches release commit SHA.
3. target host has valid `.env`, Docker/Compose availability, and disk capacity.
4. Nginx config test passes and PM2 process list is healthy after rollout.
5. rollback path can still pull and run previous stable image tag.

Fix:

1. re-run pipeline after correcting deterministic build/test failures.
2. pin deployment to known-good image digest and redeploy.
3. validate `docker compose -f docker-compose.prod.yml config` before applying.
4. run `nginx -t` and `pm2 status` on host, then reload services gracefully.
5. update `docs/operations/DEVOPS.md` and workflow templates when deploy policy changes.

## 8.15 Backup or Restore Fails

Checks:

1. latest backup job logs by component (Postgres, Redis, files) and exact failure step.
2. backup destination free space, permissions, and network reachability.
3. checksum manifest generation/verification status.
4. off-site sync status and lag against expected schedule.
5. latest successful restore drill timestamp (`RESTORE_DRILL_MAX_AGE_DAYS` policy).

Fix:

1. rerun failed backup component in isolation and capture new artifact checksum.
2. rotate expired credentials/keys for encrypted backup destination access.
3. validate restore on staging using documented process in `docs/operations/BACKUP_AND_RECOVERY.md`.
4. block risky deploy/migration until backup health is restored.
5. open incident if two consecutive scheduled backup runs fail.

## 8.16 SSL/TLS Configuration Fails

Checks:

1. certificate files exist and paths match runtime config.
2. certificate CN/SAN matches production domain.
3. certificate expiration date is above alert threshold.
4. nginx config includes both HTTP redirect and HTTPS listener blocks.
5. websocket upgrade path works over `wss://` after TLS termination.

Fix:

1. validate and reload proxy config (`nginx -t` then reload).
2. renew/reissue certificate and verify chain/intermediate files.
3. ensure `SSL_CERT_PATH` and `SSL_CERT_KEY_PATH` are mounted/readable in container.
4. verify redirect and health over HTTPS with `curl -I`.
5. apply policy from `docs/operations/SSL_CONFIGURATION.md` and rerun smoke checks.

## 9. Production Incident Triage Order

1. API 5xx trend and top failing endpoints
2. queue backlog and stalled jobs
3. Redis connectivity and lock contention
4. worker health and restart loops
5. DB lock waits / long transactions
6. audit write failures and retry depth
7. rollback decision from `docs/operations/DEPLOYMENT_RUNBOOK.md`

## 10. Diagnostic Commands

```bash
# API health
curl -s http://localhost:3000/health

# Redis reachability
redis-cli -u "$REDIS_URL" ping

# Queue keys (example)
redis-cli -u "$REDIS_URL" keys "bull:*dispatch-request-dispatch*"

# Recent API errors (adjust path/service as needed)
journalctl -u next-route-api -n 200 --no-pager

# Recent worker errors
journalctl -u next-route-worker -n 200 --no-pager
```
