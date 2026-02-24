# Environment and Configuration

## 1. Runtime

| Variable                  | Required | Default         | Description                                                                                 |
| ------------------------- | -------- | --------------- | ------------------------------------------------------------------------------------------- |
| `NODE_ENV`                | Y        | `development`   | App environment                                                                             |
| `APP_STAGE`               | N        | -               | Optional explicit stage override for env loading (`development\|test\|staging\|production`) |
| `PORT`                    | Y        | `3000`          | HTTP server port                                                                            |
| `API_PREFIX`              | N        | `/api`          | Route prefix                                                                                |
| `API_VERSION`             | N        | `v1`            | API major version path segment                                                              |
| `API_SUPPORTED_VERSIONS`  | N        | `v1`            | Allowed API major versions (comma-separated)                                                |
| `API_VERSION_HEADER_NAME` | N        | `X-API-Version` | Request header used for version negotiation                                                 |
| `API_VERSION_STRICT`      | N        | `false`         | Require version header on all API requests when true                                        |
| `CORS_ORIGINS`            | Y        | -               | Allowed CORS origins (comma-separated)                                                      |

## 1.1 dotenv-flow Stage Loading

Environment files are loaded with `dotenv-flow` using stage-aware precedence.

Reference specification:

- `docs/operations/SCRIPTS_ARCHIVE.md#2-mapping`

Stage:

1. `APP_STAGE` when set.
2. `NODE_ENV` otherwise.

Supported stages:

1. `development`
2. `test`
3. `staging`
4. `production`

File precedence (low to high):

1. `.env`
2. `.env.local`
3. `.env.{stage}`
4. `.env.{stage}.local`

Recommended files:

1. `.env` for shared non-secret defaults.
2. `.env.development`, `.env.test`, `.env.staging`, `.env.production` for stage values.
3. `.env.local` and `.env.{stage}.local` for machine-only overrides (not committed).

## 1.2 Config Validation and Startup Policy

Rules:

1. Validate all required environment variables at process startup before creating HTTP listeners.
2. Fail fast on invalid config with a deterministic startup error summary.
3. Treat malformed durations/URLs/origin lists as boot-blocking errors.
4. Expose one typed config object to all modules; avoid direct `process.env` reads outside config bootstrap.
5. In non-test environments, log warnings for risky but allowed states (for example empty origin list).

## 2. Database

| Variable            | Required | Default | Description                  |
| ------------------- | -------- | ------- | ---------------------------- |
| `DATABASE_URL`      | Y        | -       | PostgreSQL connection string |
| `DATABASE_POOL_MIN` | N        | `2`     | DB pool min                  |
| `DATABASE_POOL_MAX` | N        | `20`    | DB pool max                  |
| `POSTGIS_ENABLED`   | N        | `true`  | Enable geospatial SQL paths  |

## 3. Redis and Queue

| Variable                              | Required | Default      | Description                   |
| ------------------------------------- | -------- | ------------ | ----------------------------- |
| `REDIS_URL`                           | Y        | -            | Redis connection string       |
| `QUEUE_PREFIX`                        | N        | `next-route` | BullMQ prefix                 |
| `DISPATCH_REQUEST_OFFER_TTL_SECONDS`  | N        | `30`         | Rider offer timeout           |
| `DISPATCH_REQUEST_MAX_RETRY_CYCLES`   | N        | `5`          | Dispatch cycles before expire |
| `DISPATCH_REQUEST_ACCEPT_LOCK_TTL_MS` | N        | `8000`       | Lock TTL for accept flow      |

## 3.1 Redis Client Resilience Rules

1. Redis operations must fail quickly when the connection is unavailable (no long request hangs).
2. Retry strategy should be bounded and observable.
3. Cache/analytics paths should degrade gracefully to DB/service fallback when Redis is down.
4. Business-critical mutation paths must not silently ignore Redis failures when a lock is required.

Recommended resilience settings:

| Variable                        | Required | Default | Description                                                      |
| ------------------------------- | -------- | ------- | ---------------------------------------------------------------- |
| `REDIS_ENABLE_OFFLINE_QUEUE`    | N        | `false` | Fail fast when Redis is unavailable instead of queueing commands |
| `REDIS_CONNECT_TIMEOUT_MS`      | N        | `1000`  | Initial Redis connect timeout                                    |
| `REDIS_MAX_RETRIES_PER_REQUEST` | N        | `0`     | Command retries per request; `0` keeps failure deterministic     |
| `REDIS_RETRY_BASE_DELAY_MS`     | N        | `100`   | Retry strategy base delay                                        |
| `REDIS_RETRY_MAX_DELAY_MS`      | N        | `5000`  | Retry strategy max backoff delay                                 |

## 3.2 Caching Layer

| Variable                               | Required | Default               | Description                                                                                  |
| -------------------------------------- | -------- | --------------------- | -------------------------------------------------------------------------------------------- |
| `CACHE_ENABLED`                        | N        | `true`                | Enable Redis caching wrapper                                                                 |
| `CACHE_KEY_PREFIX`                     | N        | `next-route:cache:v1` | Cache key namespace prefix                                                                   |
| `CACHE_DEFAULT_TTL_SECONDS`            | N        | `60`                  | Fallback TTL for uncategorized keys                                                          |
| `CACHE_ANALYTICS_TTL_SECONDS`          | N        | `30`                  | TTL for analytics aggregates                                                                 |
| `CACHE_LOOKUP_TTL_SECONDS`             | N        | `300`                 | TTL for lookup/master data                                                                   |
| `CACHE_REPORTS_TTL_SECONDS`            | N        | `120`                 | TTL for report snapshots                                                                     |
| `CACHE_NEGATIVE_TTL_SECONDS`           | N        | `15`                  | TTL for not-found negative cache entries                                                     |
| `CACHE_STALE_WHILE_REVALIDATE_SECONDS` | N        | `30`                  | Optional stale serve window                                                                  |
| `CACHE_LOCK_TTL_MS`                    | N        | `5000`                | Single-flight lock TTL per key                                                               |
| `CACHE_INVALIDATION_CHANNEL`           | N        | `cache:invalidate`    | Reserved for future pub/sub invalidation mode (not required in current API-only cache phase) |
| `CACHE_MAX_VALUE_BYTES`                | N        | `1048576`             | Max serialized payload size per key                                                          |

## 3.3 Queue Runtime Modes and Feature Flags

Use explicit queue execution modes so behavior is deterministic when Redis is unavailable.

| Variable                         | Required | Default | Description                                                          |
| -------------------------------- | -------- | ------- | -------------------------------------------------------------------- |
| `REDIS_ENABLE`                   | N        | `true`  | Master flag for Redis-backed queue/cache mode                        |
| `QUEUE_INLINE_FALLBACK_ENABLED`  | N        | `true`  | Run jobs inline in API/worker process when queue backend is disabled |
| `QUEUE_KEEP_FAILED_JOBS_LIMIT`   | N        | `1000`  | Max failed jobs retained per queue for diagnostics                   |
| `QUEUE_AUDIT_WRITE_ENABLED`      | N        | `true`  | Enable async audit retry queue                                       |
| `QUEUE_REPORT_EXPORT_ENABLED`    | N        | `true`  | Enable report export async queue                                     |
| `QUEUE_DISPATCH_REQUEST_ENABLED` | N        | `true`  | Enable dispatch-request-dispatch queue                               |

Required runtime rules:

1. If `REDIS_ENABLE=false` and `QUEUE_INLINE_FALLBACK_ENABLED=true`, run eligible jobs inline and emit explicit mode logs.
2. If both are disabled (`REDIS_ENABLE=false` and fallback disabled), queue-required paths must fail deterministically.
3. Health/readiness output must expose effective mode (`redis` or `inline`) per queue class.
4. Critical lock-based flows (for example dispatch request accept locks) must fail closed if Redis lock dependency is unavailable.

## 3.4 Queue Retry and Retention Defaults

Define one shared retry profile so queue behavior remains predictable across workers.

| Variable                         | Required | Default       | Description                                          |
| -------------------------------- | -------- | ------------- | ---------------------------------------------------- |
| `QUEUE_JOB_ATTEMPTS_DEFAULT`     | N        | `5`           | Default retry attempts for transient worker failures |
| `QUEUE_JOB_BACKOFF_TYPE`         | N        | `exponential` | Backoff strategy (`fixed\|exponential`)              |
| `QUEUE_JOB_BACKOFF_DELAY_MS`     | N        | `5000`        | Base backoff delay in milliseconds                   |
| `QUEUE_JOB_REMOVE_ON_COMPLETE`   | N        | `true`        | Remove completed jobs automatically                  |
| `QUEUE_JOB_REMOVE_ON_FAIL_COUNT` | N        | `1000`        | Number of failed jobs retained for diagnostics       |

Rules:

1. Retry policy must be idempotency-safe for all handlers.
2. Business rule failures should not be retried indefinitely.
3. Failed-job retention must be large enough for incident debugging but bounded.

## 4. JWT and Security

| Variable                     | Required | Default | Description                                                       |
| ---------------------------- | -------- | ------- | ----------------------------------------------------------------- |
| `JWT_ACCESS_SECRET`          | Y        | -       | Access token signing key                                          |
| `JWT_REFRESH_SECRET`         | Y        | -       | Refresh token signing key                                         |
| `JWT_ACCESS_TTL`             | N        | `1d`    | Access token lifetime                                             |
| `JWT_REFRESH_TTL`            | N        | `30d`   | Refresh token lifetime                                            |
| `SWITCH_USER_ENABLED`        | N        | `true`  | Enable `SUPER_ADMIN` impersonation endpoint (`/auth/switch-user`) |
| `SWITCH_USER_REQUIRE_REASON` | N        | `true`  | Require non-empty impersonation reason                            |
| `RATE_LIMIT_WINDOW_MS`       | N        | `60000` | Rate limit window                                                 |
| `RATE_LIMIT_MAX`             | N        | `120`   | Max requests per window                                           |

## 4.1 OAuth and Social Login

| Variable                       | Required | Default                  | Description                      |
| ------------------------------ | -------- | ------------------------ | -------------------------------- |
| `OAUTH_SOCIAL_ENABLED`         | N        | `true`                   | Enable social login endpoints    |
| `OAUTH_ALLOWED_PROVIDERS`      | N        | `google,facebook,github` | Allowed providers list           |
| `OAUTH_CALLBACK_BASE_URL`      | Y        | -                        | Base callback URL exposed by API |
| `OAUTH_STATE_TTL_SECONDS`      | N        | `600`                    | OAuth state validity window      |
| `OAUTH_GOOGLE_CLIENT_ID`       | Y\*      | -                        | Google OAuth client id           |
| `OAUTH_GOOGLE_CLIENT_SECRET`   | Y\*      | -                        | Google OAuth client secret       |
| `OAUTH_GOOGLE_REDIRECT_URI`    | Y\*      | -                        | Google callback URI              |
| `OAUTH_FACEBOOK_CLIENT_ID`     | Y\*      | -                        | Facebook OAuth client id         |
| `OAUTH_FACEBOOK_CLIENT_SECRET` | Y\*      | -                        | Facebook OAuth client secret     |
| `OAUTH_FACEBOOK_REDIRECT_URI`  | Y\*      | -                        | Facebook callback URI            |
| `OAUTH_GITHUB_CLIENT_ID`       | Y\*      | -                        | GitHub OAuth client id           |
| `OAUTH_GITHUB_CLIENT_SECRET`   | Y\*      | -                        | GitHub OAuth client secret       |
| `OAUTH_GITHUB_REDIRECT_URI`    | Y\*      | -                        | GitHub callback URI              |

`Y*` means required when that provider is enabled in `OAUTH_ALLOWED_PROVIDERS`.

## 4.2 Multi-Factor Authentication (MFA)

| Variable                    | Required | Default     | Description                               |
| --------------------------- | -------- | ----------- | ----------------------------------------- |
| `MFA_ENABLED`               | N        | `true`      | Enable MFA flows                          |
| `MFA_ISSUER_NAME`           | N        | `NextRoute` | TOTP issuer label                         |
| `MFA_CHALLENGE_TTL_SECONDS` | N        | `300`       | MFA token TTL before verify               |
| `MFA_MAX_VERIFY_ATTEMPTS`   | N        | `5`         | Max invalid verify attempts per challenge |
| `MFA_TOTP_WINDOW`           | N        | `1`         | Accepted TOTP drift window                |
| `MFA_RECOVERY_CODES_COUNT`  | N        | `10`        | Number of recovery codes generated        |
| `MFA_SECRET_ENCRYPTION_KEY` | Y\*      | -           | Secret used to encrypt MFA seeds          |

`Y*` means required when `MFA_ENABLED=true`.

## 4.3 Logged Device Tracking

| Variable                           | Required | Default | Description                                     |
| ---------------------------------- | -------- | ------- | ----------------------------------------------- |
| `DEVICE_TRACKING_ENABLED`          | N        | `true`  | Enable logged-device/session tracking endpoints |
| `DEVICE_SESSION_MAX_PER_USER`      | N        | `10`    | Max active sessions allowed per user            |
| `DEVICE_SESSION_IDLE_TIMEOUT_DAYS` | N        | `90`    | Idle session expiration threshold               |
| `DEVICE_SESSION_CAPTURE_IP`        | N        | `true`  | Persist IP address in session metadata          |
| `DEVICE_FINGERPRINT_REQUIRED`      | N        | `false` | Require `deviceFingerprint` on login/exchange   |

## 4.4 Loyalty Program

| Variable                              | Required | Default                                              | Description                                         |
| ------------------------------------- | -------- | ---------------------------------------------------- | --------------------------------------------------- |
| `LOYALTY_ENABLED`                     | N        | `true`                                               | Enable loyalty endpoints and workers                |
| `LOYALTY_EARN_RATE_PER_CURRENCY`      | N        | `1`                                                  | Earn rate (points per currency unit)                |
| `LOYALTY_MIN_ORDER_AMOUNT_FOR_POINTS` | N        | `0`                                                  | Minimum order amount eligible for earn              |
| `LOYALTY_REWARD_REDEEM_ENABLED`       | N        | `true`                                               | Enable reward redemption flow                       |
| `LOYALTY_POINTS_EXPIRY_DAYS`          | N        | `365`                                                | Expiry window for earned points                     |
| `LOYALTY_DEFAULT_TIER`                | N        | `bronze`                                             | Default loyalty tier for new accounts               |
| `LOYALTY_TIER_THRESHOLDS_JSON`        | N        | `{\"silver\":1000,\"gold\":5000,\"platinum\":15000}` | Tier threshold map by lifetime points               |
| `LOYALTY_ADJUST_MAX_ABS_POINTS`       | N        | `100000`                                             | Max absolute points allowed in one admin adjustment |
| `LOYALTY_ENTRY_IDEMPOTENCY_TTL_HOURS` | N        | `24`                                                 | Idempotency key retention for earn/redeem/adjust    |

## 4.5 Customer Feedback

| Variable                           | Required | Default | Description                                          |
| ---------------------------------- | -------- | ------- | ---------------------------------------------------- |
| `FEEDBACK_ENABLED`                 | N        | `true`  | Enable customer feedback endpoints and related jobs  |
| `FEEDBACK_REQUIRE_COMPLETED_ORDER` | N        | `true`  | Allow submission only for completed/delivered orders |
| `FEEDBACK_RATING_MIN`              | N        | `1`     | Minimum allowed rating value                         |
| `FEEDBACK_RATING_MAX`              | N        | `5`     | Maximum allowed rating value                         |
| `FEEDBACK_MAX_COMMENT_LENGTH`      | N        | `1000`  | Max characters for feedback comment                  |
| `FEEDBACK_EDIT_WINDOW_MINUTES`     | N        | `1440`  | Allowed time window for feedback edits               |
| `FEEDBACK_LOW_RATING_THRESHOLD`    | N        | `2`     | Ratings at or below this value trigger escalation    |
| `FEEDBACK_AUTO_PUBLISH`            | N        | `false` | Auto-publish feedback without moderation queue       |

## 4.6 Auth Route Rate Limiting Policy

Apply stricter limits for auth-sensitive routes than global API limits.

Recommended policy:

1. apply dedicated limiter on `/auth/*` routes
2. keep auth limiter window shorter and max lower than general API limiter
3. return deterministic `429 RATE_LIMITED` with retry guidance
4. emit rate-limit metrics and alerts for abuse spikes

Suggested env additions:

| Variable                    | Required | Default  | Description                             |
| --------------------------- | -------- | -------- | --------------------------------------- |
| `AUTH_RATE_LIMIT_WINDOW_MS` | N        | `300000` | Auth route limiter window (5 minutes)   |
| `AUTH_RATE_LIMIT_MAX`       | N        | `10`     | Max auth requests per window per IP/key |
| `AUTH_RATE_LIMIT_ENABLED`   | N        | `true`   | Enable dedicated auth limiter           |

## 4.7 Account Protection and Token Windows

Recommended auth-hardening variables:

| Variable                                  | Required | Default | Description                                             |
| ----------------------------------------- | -------- | ------- | ------------------------------------------------------- |
| `AUTH_TRACK_LOGIN_ATTEMPTS`               | N        | `true`  | Persist login-attempt records for success/failure paths |
| `AUTH_FAILED_LOGIN_MAX_ATTEMPTS`          | N        | `5`     | Failed-attempt threshold before account is blocked      |
| `AUTH_BLOCK_REQUIRES_ADMIN_UNBLOCK`       | N        | `true`  | Keep account blocked until privileged unblock action    |
| `AUTH_REQUIRE_EMAIL_VERIFIED_FOR_SIGN_IN` | N        | `true`  | Deny sign-in/session creation when email is unverified  |
| `AUTH_RESET_TOKEN_TTL_SECONDS`            | N        | `3600`  | Password reset token lifetime                           |
| `AUTH_EMAIL_VERIFICATION_TTL_SECONDS`     | N        | `3600`  | Email verification token lifetime                       |

## 4.8 Route-Class Rate Limiting (Tiered)

Apply per-route-class limits instead of one global limiter:

1. strict class for create/mutate hotspots
2. dedicated auth class
3. baseline class for all other API reads

Suggested class policy:

| Route Class        | Example Paths                                   | Window | Max   |
| ------------------ | ----------------------------------------------- | ------ | ----- |
| `auth`             | `/login`, `/token/refresh`, `/auth/*`           | `5m`   | `10`  |
| `mutationHighRisk` | `/dispatch-requests/*`, `/orders/*`, `/trips/*` | `1m`   | `30`  |
| `mutationGeneral`  | general `POST/PATCH/DELETE` APIs                | `1m`   | `60`  |
| `readGeneral`      | general `GET` APIs                              | `1m`   | `120` |

Suggested env additions:

| Variable                            | Required | Default | Description                                          |
| ----------------------------------- | -------- | ------- | ---------------------------------------------------- |
| `RATE_LIMIT_MUTATION_WINDOW_MS`     | N        | `60000` | Window for mutation route classes                    |
| `RATE_LIMIT_MUTATION_MAX`           | N        | `60`    | Max requests for general mutation class              |
| `RATE_LIMIT_HIGH_RISK_MUTATION_MAX` | N        | `30`    | Max requests for high-risk mutation class            |
| `RATE_LIMIT_READ_WINDOW_MS`         | N        | `60000` | Window for general read routes                       |
| `RATE_LIMIT_READ_MAX`               | N        | `120`   | Max requests for general reads                       |
| `RATE_LIMIT_STANDARD_HEADERS_ONLY`  | N        | `true`  | Use `RateLimit-*` headers and disable legacy headers |

## 4.11 Communication Safety Mode (Email/SMS/OTP)

| Variable                      | Required | Default | Description                                                       |
| ----------------------------- | -------- | ------- | ----------------------------------------------------------------- |
| `REAL_COMMUNICATIONS_ENABLED` | N        | `false` | Enables real external delivery for email/sms/otp notifications    |
| `SEND_EMAIL_IN_DEVELOPMENT`   | N        | `false` | Allows email sending in non-production when real mode is disabled |
| `MAGIC_OTP_CODE`              | N        | -       | Test-only OTP bypass value for non-production                     |

Rules:

1. In non-production, default to mock/no-op external communications.
2. `MAGIC_OTP_CODE` must be disabled in production.
3. Communication mode changes must be audited due to abuse/security risk.

## 5. Uploads (Local Server Storage)

| Variable              | Required | Default                                | Description                   |
| --------------------- | -------- | -------------------------------------- | ----------------------------- |
| `UPLOAD_ROOT`         | Y        | `./storage/uploads`                    | Absolute/relative upload path |
| `UPLOAD_PUBLIC_BASE`  | N        | `/media`                               | Public URL prefix for files   |
| `UPLOAD_MAX_MB`       | N        | `10`                                   | Max upload size               |
| `UPLOAD_ALLOWED_MIME` | N        | `image/jpeg,image/png,application/pdf` | Allowed MIME list             |

## 5.1 Upload Processing Rules

1. validate MIME and max size before write
2. use deterministic path shape by entity and date to simplify backup and cleanup
3. for images, normalize format and apply controlled resize profile
4. store only relative file path in DB; convert to public URL in serializer
5. reject unsupported media types with deterministic `VALIDATION_ERROR`

Recommended path pattern:

1. `uploads/{entityType}/{assetType}/{yyyy-mm-dd}/{entityId}/{fileName}`

Recommended image profiles:

1. `avatar`: `100x100`
2. `cover`: `1200x400`
3. `event`: `800x600`
4. `badge`: `150x150`

## 6. Realtime (Socket.IO)

| Variable                  | Required | Default      | Description            |
| ------------------------- | -------- | ------------ | ---------------------- |
| `SOCKET_PATH`             | N        | `/socket.io` | Socket endpoint path   |
| `SOCKET_CORS_ORIGINS`     | Y        | -            | Allowed socket origins |
| `SOCKET_PING_TIMEOUT_MS`  | N        | `20000`      | Ping timeout           |
| `SOCKET_PING_INTERVAL_MS` | N        | `25000`      | Ping interval          |

## 7. Observability

| Variable                    | Required | Default           | Description                                      |
| --------------------------- | -------- | ----------------- | ------------------------------------------------ |
| `LOG_LEVEL`                 | N        | `info`            | Log verbosity                                    |
| `LOG_PRETTY`                | N        | `false`           | Pretty logs in local dev                         |
| `METRICS_ENABLED`           | N        | `true`            | Expose Prometheus metrics                        |
| `METRICS_PATH`              | N        | `/api/v1/metrics` | Metrics endpoint                                 |
| `AUDIT_ENABLED`             | N        | `true`            | Enable audit log writer                          |
| `AUDIT_STRICT_MODE`         | N        | `true`            | Fail critical actions when audit write fails     |
| `AUDIT_RETENTION_DAYS`      | N        | `180`             | Audit hot-data retention period                  |
| `AUDIT_RETRY_QUEUE_ENABLED` | N        | `true`            | Enable retry queue for non-critical audit writes |

## 7.1 Performance Monitoring

| Variable                             | Required | Default | Description                                             |
| ------------------------------------ | -------- | ------- | ------------------------------------------------------- |
| `PERFORMANCE_MONITORING_ENABLED`     | N        | `true`  | Enable performance summary APIs and metric aggregators  |
| `PERFORMANCE_SUMMARY_WINDOW_MINUTES` | N        | `15`    | Default time window for summary endpoints               |
| `PERFORMANCE_MAX_WINDOW_MINUTES`     | N        | `1440`  | Max allowed query window for monitoring endpoints       |
| `PERFORMANCE_TOP_ENDPOINTS_LIMIT`    | N        | `20`    | Max endpoint rows in latency/error summary              |
| `METRICS_SCRAPE_TOKEN`               | Y\*      | -       | Optional shared token for `/metrics` scrape auth        |
| `TRACING_ENABLED`                    | N        | `true`  | Enable trace/span instrumentation                       |
| `TRACING_SAMPLING_RATIO`             | N        | `0.1`   | Trace sample ratio (`0.0` to `1.0`)                     |
| `TRACING_EXPORTER`                   | N        | `otlp`  | Tracing exporter type (`otlp\| none`)                   |
| `OTEL_EXPORTER_OTLP_ENDPOINT`        | Y\*      | -       | OTLP collector endpoint when tracing exporter is `otlp` |

`Y*` means required when the related feature is enabled by policy.

## 7.2 Build Metadata and Release Traceability

| Variable                 | Required | Default               | Description                                     |
| ------------------------ | -------- | --------------------- | ----------------------------------------------- |
| `BUILD_SHA`              | N        | -                     | Short Git SHA injected at build/deploy time     |
| `BUILD_VERSION`          | N        | -                     | Human-readable release version label            |
| `BUILD_SHA_HEADER_NAME`  | N        | `X-Backend-Build-Sha` | Response header name carrying backend build sha |
| `REQUEST_ID_HEADER_NAME` | N        | `X-Request-Id`        | Correlation header exposed to clients           |

Rules:

1. API responses should include build SHA header when `BUILD_SHA` is available.
2. Incident workflows should always capture both `X-Request-Id` and build SHA from failing responses.
3. Deploy pipeline should inject immutable commit SHA for rollback traceability.

## 7.3 Audit Cold Archive Mirror (Optional)

| Variable                          | Required | Default | Description                                                    |
| --------------------------------- | -------- | ------- | -------------------------------------------------------------- | --------- | --------------- |
| `AUDIT_ARCHIVE_ENABLED`           | N        | `false` | Mirror audit events to cold analytics/archive store            |
| `AUDIT_ARCHIVE_PROVIDER`          | N        | `none`  | Archive provider (`none                                        | warehouse | objectStorage`) |
| `AUDIT_ARCHIVE_DATASET`           | N        | -       | Dataset/bucket/container target for audit archive              |
| `AUDIT_ARCHIVE_TABLE`             | N        | -       | Table/object prefix used for partitioned audit archive writes  |
| `AUDIT_ARCHIVE_BATCH_SIZE`        | N        | `500`   | Batch size for mirror writes                                   |
| `AUDIT_ARCHIVE_INSERT_ID_ENABLED` | N        | `true`  | Use audit id as deterministic dedupe key during archive insert |
| `AUDIT_ARCHIVE_PARTITION_BY`      | N        | `day`   | Partition strategy (`day` expected for hot/cold lifecycle)     |

Rules:

1. Primary audit DB write remains source of truth; archive mirror is asynchronous.
2. Archive failures must be observable and retryable without losing primary audit durability.
3. Archive schema must preserve `auditId`, `correlationId`, `source`, `action`, and timestamps.

## 8. Export and Reporting

| Variable                           | Required | Default         | Description                                         |
| ---------------------------------- | -------- | --------------- | --------------------------------------------------- |
| `EXPORT_TMP_DIR`                   | N        | `./storage/tmp` | Temp export path                                    |
| `EXPORT_MAX_ROWS`                  | N        | `100000`        | Max export rows                                     |
| `EXPORT_DEFAULT_FORMAT`            | N        | `xlsx`          | Default export format                               |
| `EXPORT_SUPPORTED_FORMATS`         | N        | `json,csv,xlsx` | Allowed export formats                              |
| `REPORTS_ENABLED`                  | N        | `true`          | Enable reporting endpoints and aggregation services |
| `REPORTS_DEFAULT_WINDOW_DAYS`      | N        | `30`            | Default date window used when report range omitted  |
| `REPORTS_MAX_WINDOW_DAYS`          | N        | `366`           | Maximum allowed report range                        |
| `REPORTS_ASYNC_EXPORT_ENABLED`     | N        | `true`          | Enable async report export job endpoints            |
| `REPORTS_EXPORT_QUEUE_CONCURRENCY` | N        | `4`             | Worker concurrency for report export jobs           |
| `REPORTS_JOB_RETENTION_HOURS`      | N        | `72`            | Retention for ready/failed report jobs and files    |

## 9. Localization

| Variable                 | Required | Default | Description                    |
| ------------------------ | -------- | ------- | ------------------------------ |
| `I18N_ENABLED`           | N        | `true`  | Enable localization middleware |
| `I18N_DEFAULT_LOCALE`    | N        | `en`    | Fallback locale                |
| `I18N_SUPPORTED_LOCALES` | N        | `en,ar` | Supported locales              |

## 9.1 Timezone and Locale Context

| Variable                     | Required | Default      | Description                                                 |
| ---------------------------- | -------- | ------------ | ----------------------------------------------------------- |
| `DEFAULT_TIMEZONE`           | N        | `UTC`        | Default timezone used when user/profile timezone is absent  |
| `TIMEZONE_HEADER_NAME`       | N        | `X-Timezone` | Optional client timezone header key                         |
| `TIMEZONE_STRICT_VALIDATION` | N        | `true`       | Reject unknown timezone values instead of silently fallback |

## 10. DevOps and Deployment

| Variable                           | Required | Default                       | Description                                           |
| ---------------------------------- | -------- | ----------------------------- | ----------------------------------------------------- |
| `DEPLOYMENT_MODE`                  | N        | `compose`                     | Deployment mode (`compose\|k8s\| systemd`)            |
| `DOCKER_IMAGE_REPOSITORY`          | N        | `ghcr.io/your-org/next-route` | Container image repository                            |
| `DOCKER_IMAGE_TAG`                 | N        | `latest`                      | Runtime image tag                                     |
| `PM2_INSTANCES`                    | N        | `max`                         | PM2 instance count (`max` or integer)                 |
| `PM2_MAX_MEMORY_RESTART`           | N        | `512M`                        | PM2 memory threshold before restart                   |
| `PM2_LOG_DATE_FORMAT`              | N        | `YYYY-MM-DD HH:mm:ss Z`       | PM2 log timestamp format                              |
| `NGINX_CLIENT_MAX_BODY_SIZE`       | N        | `10m`                         | Max upload body size at reverse proxy                 |
| `NGINX_PROXY_READ_TIMEOUT_SECONDS` | N        | `60`                          | Reverse proxy read timeout                            |
| `GITHUB_ACTIONS_DEPLOY_ENABLED`    | N        | `true`                        | Enables deployment workflow policy in release process |

## 10.1 SSL and Certificates

| Variable                     | Required | Default           | Description                                   |
| ---------------------------- | -------- | ----------------- | --------------------------------------------- |
| `SSL_ENABLED`                | N        | `true`            | Enable HTTPS listener/policy in reverse proxy |
| `SSL_REDIRECT_HTTP`          | N        | `true`            | Redirect HTTP (`80`) to HTTPS (`443`)         |
| `SSL_CERT_PATH`              | Y\*      | -                 | TLS certificate chain path (`fullchain.pem`)  |
| `SSL_CERT_KEY_PATH`          | Y\*      | -                 | TLS private key path (`privkey.pem`)          |
| `SSL_PROTOCOLS`              | N        | `TLSv1.2 TLSv1.3` | Allowed TLS protocols                         |
| `SSL_HSTS_ENABLED`           | N        | `true`            | Add HSTS header in production                 |
| `SSL_HSTS_MAX_AGE_SECONDS`   | N        | `31536000`        | HSTS max age value                            |
| `SSL_RENEWAL_ENABLED`        | N        | `true`            | Enable automated certificate renewal job      |
| `SSL_RENEWAL_PROVIDER`       | N        | `certbot`         | Renewal provider (`certbot\ managed\|custom`) |
| `SSL_CERT_EXPIRY_ALERT_DAYS` | N        | `21`              | Alert threshold before certificate expiry     |

`Y*` means required when the related feature is enabled by policy.

## 10.2 Backup and Recovery

| Variable                          | Required | Default                   | Description                                         |
| --------------------------------- | -------- | ------------------------- | --------------------------------------------------- |
| `BACKUP_ENABLED`                  | N        | `true`                    | Enable scheduled backup jobs                        |
| `BACKUP_BASE_DIR`                 | N        | `/var/backups/next-route` | Local backup directory root                         |
| `BACKUP_POSTGRES_ENABLED`         | N        | `true`                    | Enable PostgreSQL backup job                        |
| `BACKUP_REDIS_ENABLED`            | N        | `true`                    | Enable Redis backup job                             |
| `BACKUP_FILES_ENABLED`            | N        | `true`                    | Enable uploads/exports file backup job              |
| `BACKUP_RETENTION_DAILY_DAYS`     | N        | `14`                      | Daily backup retention window                       |
| `BACKUP_RETENTION_WEEKLY_WEEKS`   | N        | `8`                       | Weekly backup retention window                      |
| `BACKUP_RETENTION_MONTHLY_MONTHS` | N        | `12`                      | Monthly backup retention window                     |
| `BACKUP_OFFSITE_SYNC_ENABLED`     | N        | `true`                    | Enable off-host backup replication                  |
| `BACKUP_OFFSITE_URI`              | Y\*      | -                         | Off-site backup destination URI/path                |
| `BACKUP_ENCRYPTION_ENABLED`       | N        | `true`                    | Encrypt backup artifacts before storage             |
| `BACKUP_ENCRYPTION_KEY_REF`       | Y\*      | -                         | Key reference used by backup encryption process     |
| `RESTORE_DRILL_REQUIRED`          | N        | `true`                    | Require scheduled restore drill evidence            |
| `RESTORE_DRILL_MAX_AGE_DAYS`      | N        | `30`                      | Max age of latest successful restore drill evidence |

`Y*` means required when the related feature is enabled by policy.

## 11. Recommended .env Example

```env
NODE_ENV=development
APP_STAGE=development
PORT=3000
API_PREFIX=/api
API_VERSION=v1
API_SUPPORTED_VERSIONS=v1
API_VERSION_HEADER_NAME=X-API-Version
API_VERSION_STRICT=false
CORS_ORIGINS=http://localhost:5173,http://localhost:4000

DATABASE_URL=postgresql://next-route:next-route@localhost:5432/next-route
POSTGIS_ENABLED=true

REDIS_URL=redis://localhost:6379
QUEUE_PREFIX=next-route
DISPATCH_REQUEST_OFFER_TTL_SECONDS=30
DISPATCH_REQUEST_MAX_RETRY_CYCLES=5
DISPATCH_REQUEST_ACCEPT_LOCK_TTL_MS=8000
CACHE_ENABLED=true
CACHE_KEY_PREFIX=next-route:cache:v1
CACHE_DEFAULT_TTL_SECONDS=60
CACHE_ANALYTICS_TTL_SECONDS=30
CACHE_LOOKUP_TTL_SECONDS=300
CACHE_REPORTS_TTL_SECONDS=120
CACHE_NEGATIVE_TTL_SECONDS=15
CACHE_STALE_WHILE_REVALIDATE_SECONDS=30
CACHE_LOCK_TTL_MS=5000
CACHE_INVALIDATION_CHANNEL=cache:invalidate
CACHE_MAX_VALUE_BYTES=1048576

JWT_ACCESS_SECRET=change_me_access
JWT_REFRESH_SECRET=change_me_refresh
JWT_ACCESS_TTL=1d
JWT_REFRESH_TTL=30d
OAUTH_SOCIAL_ENABLED=true
OAUTH_ALLOWED_PROVIDERS=google,facebook,github
OAUTH_CALLBACK_BASE_URL=http://localhost:3000/api/v1/auth/social
OAUTH_STATE_TTL_SECONDS=600
OAUTH_GOOGLE_CLIENT_ID=change_me_google_client_id
OAUTH_GOOGLE_CLIENT_SECRET=change_me_google_client_secret
OAUTH_GOOGLE_REDIRECT_URI=http://localhost:3000/api/v1/auth/social/google/callback/
OAUTH_FACEBOOK_CLIENT_ID=change_me_facebook_client_id
OAUTH_FACEBOOK_CLIENT_SECRET=change_me_facebook_client_secret
OAUTH_FACEBOOK_REDIRECT_URI=http://localhost:3000/api/v1/auth/social/facebook/callback/
OAUTH_GITHUB_CLIENT_ID=change_me_github_client_id
OAUTH_GITHUB_CLIENT_SECRET=change_me_github_client_secret
OAUTH_GITHUB_REDIRECT_URI=http://localhost:3000/api/v1/auth/social/github/callback/
MFA_ENABLED=true
MFA_ISSUER_NAME=NextRoute
MFA_CHALLENGE_TTL_SECONDS=300
MFA_MAX_VERIFY_ATTEMPTS=5
MFA_TOTP_WINDOW=1
MFA_RECOVERY_CODES_COUNT=10
MFA_SECRET_ENCRYPTION_KEY=change_me_32_chars_min
DEVICE_TRACKING_ENABLED=true
DEVICE_SESSION_MAX_PER_USER=10
DEVICE_SESSION_IDLE_TIMEOUT_DAYS=90
DEVICE_SESSION_CAPTURE_IP=true
DEVICE_FINGERPRINT_REQUIRED=false
LOYALTY_ENABLED=true
LOYALTY_EARN_RATE_PER_CURRENCY=1
LOYALTY_MIN_ORDER_AMOUNT_FOR_POINTS=0
LOYALTY_REWARD_REDEEM_ENABLED=true
LOYALTY_POINTS_EXPIRY_DAYS=365
LOYALTY_DEFAULT_TIER=bronze
LOYALTY_TIER_THRESHOLDS_JSON={"silver":1000,"gold":5000,"platinum":15000}
LOYALTY_ADJUST_MAX_ABS_POINTS=100000
LOYALTY_ENTRY_IDEMPOTENCY_TTL_HOURS=24
FEEDBACK_ENABLED=true
FEEDBACK_REQUIRE_COMPLETED_ORDER=true
FEEDBACK_RATING_MIN=1
FEEDBACK_RATING_MAX=5
FEEDBACK_MAX_COMMENT_LENGTH=1000
FEEDBACK_EDIT_WINDOW_MINUTES=1440
FEEDBACK_LOW_RATING_THRESHOLD=2
FEEDBACK_AUTO_PUBLISH=false

UPLOAD_ROOT=./storage/uploads
UPLOAD_PUBLIC_BASE=/media
UPLOAD_MAX_MB=10
UPLOAD_ALLOWED_MIME=image/jpeg,image/png,application/pdf

EXPORT_DEFAULT_FORMAT=xlsx
EXPORT_SUPPORTED_FORMATS=json,csv,xlsx
REPORTS_ENABLED=true
REPORTS_DEFAULT_WINDOW_DAYS=30
REPORTS_MAX_WINDOW_DAYS=366
REPORTS_ASYNC_EXPORT_ENABLED=true
REPORTS_EXPORT_QUEUE_CONCURRENCY=4
REPORTS_JOB_RETENTION_HOURS=72
I18N_ENABLED=true
I18N_DEFAULT_LOCALE=en
I18N_SUPPORTED_LOCALES=en,ar
DEPLOYMENT_MODE=compose
DOCKER_IMAGE_REPOSITORY=ghcr.io/your-org/next-route
DOCKER_IMAGE_TAG=latest
PM2_INSTANCES=max
PM2_MAX_MEMORY_RESTART=512M
PM2_LOG_DATE_FORMAT="YYYY-MM-DD HH:mm:ss Z"
NGINX_CLIENT_MAX_BODY_SIZE=10m
NGINX_PROXY_READ_TIMEOUT_SECONDS=60
GITHUB_ACTIONS_DEPLOY_ENABLED=true
SSL_ENABLED=true
SSL_REDIRECT_HTTP=true
SSL_CERT_PATH=/etc/letsencrypt/live/api.example.com/fullchain.pem
SSL_CERT_KEY_PATH=/etc/letsencrypt/live/api.example.com/privkey.pem
SSL_PROTOCOLS=TLSv1.2 TLSv1.3
SSL_HSTS_ENABLED=true
SSL_HSTS_MAX_AGE_SECONDS=31536000
SSL_RENEWAL_ENABLED=true
SSL_RENEWAL_PROVIDER=certbot
SSL_CERT_EXPIRY_ALERT_DAYS=21
BACKUP_ENABLED=true
BACKUP_BASE_DIR=/var/backups/next-route
BACKUP_POSTGRES_ENABLED=true
BACKUP_REDIS_ENABLED=true
BACKUP_FILES_ENABLED=true
BACKUP_RETENTION_DAILY_DAYS=14
BACKUP_RETENTION_WEEKLY_WEEKS=8
BACKUP_RETENTION_MONTHLY_MONTHS=12
BACKUP_OFFSITE_SYNC_ENABLED=true
BACKUP_OFFSITE_URI=sftp://backup@backup-host:/data/next-route
BACKUP_ENCRYPTION_ENABLED=true
BACKUP_ENCRYPTION_KEY_REF=ops-kms://next-route-backup-key
RESTORE_DRILL_REQUIRED=true
RESTORE_DRILL_MAX_AGE_DAYS=30

SOCKET_CORS_ORIGINS=http://localhost:5173
LOG_LEVEL=debug
METRICS_ENABLED=true
METRICS_PATH=/api/v1/metrics
PERFORMANCE_MONITORING_ENABLED=true
PERFORMANCE_SUMMARY_WINDOW_MINUTES=15
PERFORMANCE_MAX_WINDOW_MINUTES=1440
PERFORMANCE_TOP_ENDPOINTS_LIMIT=20
METRICS_SCRAPE_TOKEN=change_me_metrics_token
TRACING_ENABLED=true
TRACING_SAMPLING_RATIO=0.1
TRACING_EXPORTER=otlp
OTEL_EXPORTER_OTLP_ENDPOINT=http://localhost:4318
AUDIT_ENABLED=true
AUDIT_STRICT_MODE=true
AUDIT_RETENTION_DAYS=180
AUDIT_RETRY_QUEUE_ENABLED=true
```

## 12. Config Validation

Validate env at startup with Zod:

1. Load stage files via `dotenv-flow` before schema validation.
2. Fail fast for missing required keys.
3. Validate numeric ranges and enums.
4. Print safe config summary (without secrets).
