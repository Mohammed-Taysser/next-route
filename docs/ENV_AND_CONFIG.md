# Environment and Configuration

## 1. Runtime

| Variable | Required | Default | Description |
|---|---|---|---|
| `NODE_ENV` | Y | `development` | App environment |
| `APP_STAGE` | N | - | Optional explicit stage override for env loading (`development|test|staging|production`) |
| `PORT` | Y | `3000` | HTTP server port |
| `API_PREFIX` | N | `/api` | Route prefix |
| `API_VERSION` | N | `v1` | API major version path segment |
| `API_SUPPORTED_VERSIONS` | N | `v1` | Allowed API major versions (comma-separated) |
| `API_VERSION_HEADER_NAME` | N | `X-API-Version` | Request header used for version negotiation |
| `API_VERSION_STRICT` | N | `false` | Require version header on all API requests when true |
| `CORS_ORIGINS` | Y | - | Allowed CORS origins (comma-separated) |

## 1.1 dotenv-flow Stage Loading

Environment files are loaded with `dotenv-flow` using stage-aware precedence.

Reference specification:
- `docs/SCRIPTS_ARCHIVE.md#2-mapping`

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

## 2. Database

| Variable | Required | Default | Description |
|---|---|---|---|
| `DATABASE_URL` | Y | - | PostgreSQL connection string |
| `DATABASE_POOL_MIN` | N | `2` | DB pool min |
| `DATABASE_POOL_MAX` | N | `20` | DB pool max |
| `POSTGIS_ENABLED` | N | `true` | Enable geospatial SQL paths |

## 3. Redis and Queue

| Variable | Required | Default | Description |
|---|---|---|---|
| `REDIS_URL` | Y | - | Redis connection string |
| `QUEUE_PREFIX` | N | `trust` | BullMQ prefix |
| `REQUEST_OFFER_TTL_SECONDS` | N | `30` | Rider offer timeout |
| `REQUEST_MAX_RETRY_CYCLES` | N | `5` | Dispatch cycles before expire |
| `REQUEST_ACCEPT_LOCK_TTL_MS` | N | `8000` | Lock TTL for accept flow |

## 3.1 Caching Layer

| Variable | Required | Default | Description |
|---|---|---|---|
| `CACHE_ENABLED` | N | `true` | Enable Redis caching wrapper |
| `CACHE_KEY_PREFIX` | N | `trust:cache:v1` | Cache key namespace prefix |
| `CACHE_DEFAULT_TTL_SECONDS` | N | `60` | Fallback TTL for uncategorized keys |
| `CACHE_ANALYTICS_TTL_SECONDS` | N | `30` | TTL for analytics aggregates |
| `CACHE_LOOKUP_TTL_SECONDS` | N | `300` | TTL for lookup/master data |
| `CACHE_REPORTS_TTL_SECONDS` | N | `120` | TTL for report snapshots |
| `CACHE_NEGATIVE_TTL_SECONDS` | N | `15` | TTL for not-found negative cache entries |
| `CACHE_STALE_WHILE_REVALIDATE_SECONDS` | N | `30` | Optional stale serve window |
| `CACHE_LOCK_TTL_MS` | N | `5000` | Single-flight lock TTL per key |
| `CACHE_INVALIDATION_CHANNEL` | N | `cache:invalidate` | Reserved for future pub/sub invalidation mode (not required in current API-only cache phase) |
| `CACHE_MAX_VALUE_BYTES` | N | `1048576` | Max serialized payload size per key |

## 4. JWT and Security

| Variable | Required | Default | Description |
|---|---|---|---|
| `JWT_ACCESS_SECRET` | Y | - | Access token signing key |
| `JWT_REFRESH_SECRET` | Y | - | Refresh token signing key |
| `JWT_ACCESS_TTL` | N | `1d` | Access token lifetime |
| `JWT_REFRESH_TTL` | N | `30d` | Refresh token lifetime |
| `RATE_LIMIT_WINDOW_MS` | N | `60000` | Rate limit window |
| `RATE_LIMIT_MAX` | N | `120` | Max requests per window |

## 4.1 OAuth and Social Login

| Variable | Required | Default | Description |
|---|---|---|---|
| `OAUTH_SOCIAL_ENABLED` | N | `true` | Enable social login endpoints |
| `OAUTH_ALLOWED_PROVIDERS` | N | `google,facebook,github` | Allowed providers list |
| `OAUTH_CALLBACK_BASE_URL` | Y | - | Base callback URL exposed by API |
| `OAUTH_STATE_TTL_SECONDS` | N | `600` | OAuth state validity window |
| `OAUTH_GOOGLE_CLIENT_ID` | Y* | - | Google OAuth client id |
| `OAUTH_GOOGLE_CLIENT_SECRET` | Y* | - | Google OAuth client secret |
| `OAUTH_GOOGLE_REDIRECT_URI` | Y* | - | Google callback URI |
| `OAUTH_FACEBOOK_CLIENT_ID` | Y* | - | Facebook OAuth client id |
| `OAUTH_FACEBOOK_CLIENT_SECRET` | Y* | - | Facebook OAuth client secret |
| `OAUTH_FACEBOOK_REDIRECT_URI` | Y* | - | Facebook callback URI |
| `OAUTH_GITHUB_CLIENT_ID` | Y* | - | GitHub OAuth client id |
| `OAUTH_GITHUB_CLIENT_SECRET` | Y* | - | GitHub OAuth client secret |
| `OAUTH_GITHUB_REDIRECT_URI` | Y* | - | GitHub callback URI |

`Y*` means required when that provider is enabled in `OAUTH_ALLOWED_PROVIDERS`.

## 4.2 Multi-Factor Authentication (MFA)

| Variable | Required | Default | Description |
|---|---|---|---|
| `MFA_ENABLED` | N | `true` | Enable MFA flows |
| `MFA_ISSUER_NAME` | N | `Trust Delivery` | TOTP issuer label |
| `MFA_CHALLENGE_TTL_SECONDS` | N | `300` | MFA token TTL before verify |
| `MFA_MAX_VERIFY_ATTEMPTS` | N | `5` | Max invalid verify attempts per challenge |
| `MFA_TOTP_WINDOW` | N | `1` | Accepted TOTP drift window |
| `MFA_RECOVERY_CODES_COUNT` | N | `10` | Number of recovery codes generated |
| `MFA_SECRET_ENCRYPTION_KEY` | Y* | - | Secret used to encrypt MFA seeds |

`Y*` means required when `MFA_ENABLED=true`.

## 4.3 Logged Device Tracking

| Variable | Required | Default | Description |
|---|---|---|---|
| `DEVICE_TRACKING_ENABLED` | N | `true` | Enable logged-device/session tracking endpoints |
| `DEVICE_SESSION_MAX_PER_USER` | N | `10` | Max active sessions allowed per user |
| `DEVICE_SESSION_IDLE_TIMEOUT_DAYS` | N | `90` | Idle session expiration threshold |
| `DEVICE_SESSION_CAPTURE_IP` | N | `true` | Persist IP address in session metadata |
| `DEVICE_FINGERPRINT_REQUIRED` | N | `false` | Require `deviceFingerprint` on login/exchange |

## 4.4 Loyalty Program

| Variable | Required | Default | Description |
|---|---|---|---|
| `LOYALTY_ENABLED` | N | `true` | Enable loyalty endpoints and workers |
| `LOYALTY_EARN_RATE_PER_CURRENCY` | N | `1` | Earn rate (points per currency unit) |
| `LOYALTY_MIN_ORDER_AMOUNT_FOR_POINTS` | N | `0` | Minimum order amount eligible for earn |
| `LOYALTY_REWARD_REDEEM_ENABLED` | N | `true` | Enable reward redemption flow |
| `LOYALTY_POINTS_EXPIRY_DAYS` | N | `365` | Expiry window for earned points |
| `LOYALTY_DEFAULT_TIER` | N | `bronze` | Default loyalty tier for new accounts |
| `LOYALTY_TIER_THRESHOLDS_JSON` | N | `{\"silver\":1000,\"gold\":5000,\"platinum\":15000}` | Tier threshold map by lifetime points |
| `LOYALTY_ADJUST_MAX_ABS_POINTS` | N | `100000` | Max absolute points allowed in one admin adjustment |
| `LOYALTY_ENTRY_IDEMPOTENCY_TTL_HOURS` | N | `24` | Idempotency key retention for earn/redeem/adjust |

## 4.5 Customer Feedback

| Variable | Required | Default | Description |
|---|---|---|---|
| `FEEDBACK_ENABLED` | N | `true` | Enable customer feedback endpoints and related jobs |
| `FEEDBACK_REQUIRE_COMPLETED_ORDER` | N | `true` | Allow submission only for completed/delivered orders |
| `FEEDBACK_RATING_MIN` | N | `1` | Minimum allowed rating value |
| `FEEDBACK_RATING_MAX` | N | `5` | Maximum allowed rating value |
| `FEEDBACK_MAX_COMMENT_LENGTH` | N | `1000` | Max characters for feedback comment |
| `FEEDBACK_EDIT_WINDOW_MINUTES` | N | `1440` | Allowed time window for feedback edits |
| `FEEDBACK_LOW_RATING_THRESHOLD` | N | `2` | Ratings at or below this value trigger escalation |
| `FEEDBACK_AUTO_PUBLISH` | N | `false` | Auto-publish feedback without moderation queue |

## 5. Uploads (Local Server Storage)

| Variable | Required | Default | Description |
|---|---|---|---|
| `UPLOAD_ROOT` | Y | `./storage/uploads` | Absolute/relative upload path |
| `UPLOAD_PUBLIC_BASE` | N | `/media` | Public URL prefix for files |
| `UPLOAD_MAX_MB` | N | `10` | Max upload size |
| `UPLOAD_ALLOWED_MIME` | N | `image/jpeg,image/png,application/pdf` | Allowed MIME list |

## 6. Realtime (Socket.IO)

| Variable | Required | Default | Description |
|---|---|---|---|
| `SOCKET_PATH` | N | `/socket.io` | Socket endpoint path |
| `SOCKET_CORS_ORIGINS` | Y | - | Allowed socket origins |
| `SOCKET_PING_TIMEOUT_MS` | N | `20000` | Ping timeout |
| `SOCKET_PING_INTERVAL_MS` | N | `25000` | Ping interval |

## 7. Observability

| Variable | Required | Default | Description |
|---|---|---|---|
| `LOG_LEVEL` | N | `info` | Log verbosity |
| `LOG_PRETTY` | N | `false` | Pretty logs in local dev |
| `METRICS_ENABLED` | N | `true` | Expose Prometheus metrics |
| `METRICS_PATH` | N | `/api/v1/metrics` | Metrics endpoint |
| `AUDIT_ENABLED` | N | `true` | Enable audit log writer |
| `AUDIT_STRICT_MODE` | N | `true` | Fail critical actions when audit write fails |
| `AUDIT_RETENTION_DAYS` | N | `180` | Audit hot-data retention period |
| `AUDIT_RETRY_QUEUE_ENABLED` | N | `true` | Enable retry queue for non-critical audit writes |

## 7.1 Performance Monitoring

| Variable | Required | Default | Description |
|---|---|---|---|
| `PERFORMANCE_MONITORING_ENABLED` | N | `true` | Enable performance summary APIs and metric aggregators |
| `PERFORMANCE_SUMMARY_WINDOW_MINUTES` | N | `15` | Default time window for summary endpoints |
| `PERFORMANCE_MAX_WINDOW_MINUTES` | N | `1440` | Max allowed query window for monitoring endpoints |
| `PERFORMANCE_TOP_ENDPOINTS_LIMIT` | N | `20` | Max endpoint rows in latency/error summary |
| `METRICS_SCRAPE_TOKEN` | Y* | - | Optional shared token for `/metrics` scrape auth |
| `TRACING_ENABLED` | N | `true` | Enable trace/span instrumentation |
| `TRACING_SAMPLING_RATIO` | N | `0.1` | Trace sample ratio (`0.0` to `1.0`) |
| `TRACING_EXPORTER` | N | `otlp` | Tracing exporter type (`otlp|none`) |
| `OTEL_EXPORTER_OTLP_ENDPOINT` | Y* | - | OTLP collector endpoint when tracing exporter is `otlp` |

`Y*` means required when the related feature is enabled by policy.

## 8. Export and Reporting

| Variable | Required | Default | Description |
|---|---|---|---|
| `EXPORT_TMP_DIR` | N | `./storage/tmp` | Temp export path |
| `EXPORT_MAX_ROWS` | N | `100000` | Max export rows |
| `EXPORT_DEFAULT_FORMAT` | N | `xlsx` | Default export format |
| `EXPORT_SUPPORTED_FORMATS` | N | `json,csv,xlsx` | Allowed export formats |
| `REPORTS_ENABLED` | N | `true` | Enable reporting endpoints and aggregation services |
| `REPORTS_DEFAULT_WINDOW_DAYS` | N | `30` | Default date window used when report range omitted |
| `REPORTS_MAX_WINDOW_DAYS` | N | `366` | Maximum allowed report range |
| `REPORTS_ASYNC_EXPORT_ENABLED` | N | `true` | Enable async report export job endpoints |
| `REPORTS_EXPORT_QUEUE_CONCURRENCY` | N | `4` | Worker concurrency for report export jobs |
| `REPORTS_JOB_RETENTION_HOURS` | N | `72` | Retention for ready/failed report jobs and files |

## 9. Localization

| Variable | Required | Default | Description |
|---|---|---|---|
| `I18N_ENABLED` | N | `true` | Enable localization middleware |
| `I18N_DEFAULT_LOCALE` | N | `en` | Fallback locale |
| `I18N_SUPPORTED_LOCALES` | N | `en,ar` | Supported locales |

## 10. DevOps and Deployment

| Variable | Required | Default | Description |
|---|---|---|---|
| `DEPLOYMENT_MODE` | N | `compose` | Deployment mode (`compose|k8s|systemd`) |
| `DOCKER_IMAGE_REPOSITORY` | N | `ghcr.io/your-org/trust-node` | Container image repository |
| `DOCKER_IMAGE_TAG` | N | `latest` | Runtime image tag |
| `PM2_INSTANCES` | N | `max` | PM2 instance count (`max` or integer) |
| `PM2_MAX_MEMORY_RESTART` | N | `512M` | PM2 memory threshold before restart |
| `PM2_LOG_DATE_FORMAT` | N | `YYYY-MM-DD HH:mm:ss Z` | PM2 log timestamp format |
| `NGINX_CLIENT_MAX_BODY_SIZE` | N | `10m` | Max upload body size at reverse proxy |
| `NGINX_PROXY_READ_TIMEOUT_SECONDS` | N | `60` | Reverse proxy read timeout |
| `GITHUB_ACTIONS_DEPLOY_ENABLED` | N | `true` | Enables deployment workflow policy in release process |

## 10.1 SSL and Certificates

| Variable | Required | Default | Description |
|---|---|---|---|
| `SSL_ENABLED` | N | `true` | Enable HTTPS listener/policy in reverse proxy |
| `SSL_REDIRECT_HTTP` | N | `true` | Redirect HTTP (`80`) to HTTPS (`443`) |
| `SSL_CERT_PATH` | Y* | - | TLS certificate chain path (`fullchain.pem`) |
| `SSL_CERT_KEY_PATH` | Y* | - | TLS private key path (`privkey.pem`) |
| `SSL_PROTOCOLS` | N | `TLSv1.2 TLSv1.3` | Allowed TLS protocols |
| `SSL_HSTS_ENABLED` | N | `true` | Add HSTS header in production |
| `SSL_HSTS_MAX_AGE_SECONDS` | N | `31536000` | HSTS max age value |
| `SSL_RENEWAL_ENABLED` | N | `true` | Enable automated certificate renewal job |
| `SSL_RENEWAL_PROVIDER` | N | `certbot` | Renewal provider (`certbot|managed|custom`) |
| `SSL_CERT_EXPIRY_ALERT_DAYS` | N | `21` | Alert threshold before certificate expiry |

`Y*` means required when the related feature is enabled by policy.

## 10.2 Backup and Recovery

| Variable | Required | Default | Description |
|---|---|---|---|
| `BACKUP_ENABLED` | N | `true` | Enable scheduled backup jobs |
| `BACKUP_BASE_DIR` | N | `/var/backups/trust-node` | Local backup directory root |
| `BACKUP_POSTGRES_ENABLED` | N | `true` | Enable PostgreSQL backup job |
| `BACKUP_REDIS_ENABLED` | N | `true` | Enable Redis backup job |
| `BACKUP_FILES_ENABLED` | N | `true` | Enable uploads/exports file backup job |
| `BACKUP_RETENTION_DAILY_DAYS` | N | `14` | Daily backup retention window |
| `BACKUP_RETENTION_WEEKLY_WEEKS` | N | `8` | Weekly backup retention window |
| `BACKUP_RETENTION_MONTHLY_MONTHS` | N | `12` | Monthly backup retention window |
| `BACKUP_OFFSITE_SYNC_ENABLED` | N | `true` | Enable off-host backup replication |
| `BACKUP_OFFSITE_URI` | Y* | - | Off-site backup destination URI/path |
| `BACKUP_ENCRYPTION_ENABLED` | N | `true` | Encrypt backup artifacts before storage |
| `BACKUP_ENCRYPTION_KEY_REF` | Y* | - | Key reference used by backup encryption process |
| `RESTORE_DRILL_REQUIRED` | N | `true` | Require scheduled restore drill evidence |
| `RESTORE_DRILL_MAX_AGE_DAYS` | N | `30` | Max age of latest successful restore drill evidence |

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

DATABASE_URL=postgresql://trust:trust@localhost:5432/trust_delivery
POSTGIS_ENABLED=true

REDIS_URL=redis://localhost:6379
QUEUE_PREFIX=trust
REQUEST_OFFER_TTL_SECONDS=30
REQUEST_MAX_RETRY_CYCLES=5
REQUEST_ACCEPT_LOCK_TTL_MS=8000
CACHE_ENABLED=true
CACHE_KEY_PREFIX=trust:cache:v1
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
MFA_ISSUER_NAME=Trust Delivery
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
DOCKER_IMAGE_REPOSITORY=ghcr.io/your-org/trust-node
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
BACKUP_BASE_DIR=/var/backups/trust-node
BACKUP_POSTGRES_ENABLED=true
BACKUP_REDIS_ENABLED=true
BACKUP_FILES_ENABLED=true
BACKUP_RETENTION_DAILY_DAYS=14
BACKUP_RETENTION_WEEKLY_WEEKS=8
BACKUP_RETENTION_MONTHLY_MONTHS=12
BACKUP_OFFSITE_SYNC_ENABLED=true
BACKUP_OFFSITE_URI=sftp://backup@backup-host:/data/trust-node
BACKUP_ENCRYPTION_ENABLED=true
BACKUP_ENCRYPTION_KEY_REF=ops-kms://trust-node-backup-key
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
