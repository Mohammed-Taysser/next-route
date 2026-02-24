# Deployment Runbook

## 1. Purpose

Standard deployment and rollback procedure for the Node backend.

Related baseline:

- `docs/operations/DEVOPS.md`
- `docs/operations/BACKUP_AND_RECOVERY.md`
- `docs/operations/SSL_CONFIGURATION.md`

## 2. Preconditions

1. All CI checks are green.
2. Migrations are reviewed and backward-compatible.
3. `docs/architecture/IMPLEMENTATION_DECISIONS.md` has no unresolved critical decisions.
4. Staging smoke tests passed.
5. Latest required performance profiles passed (`baseline` and pre-release profiles per `docs/operations/PERFORMANCE_TESTING.md`).
6. Latest GitHub Actions CI workflow run is green for release commit.
7. Latest scheduled backup completed successfully and restore point is verified.
8. TLS certificate is valid and not near expiry for production domain.

## 3. Release Artifacts

1. Versioned container image
2. Database migration bundle
3. Config/env manifest
4. Release notes with risk flags
5. Performance testing artifact bundle (summary + threshold gate results)
6. Deployment workflow run reference (`workflow`, `runId`, image digest/tag)
7. Backup set reference (`backupId`, timestamp, checksum manifest)
8. TLS artifact reference (certificate serial/notAfter date and renewal job status)

## 4. Deployment Steps

1. Announce deployment window.
2. Confirm target image tag/digest produced by CI (`ghcr` or internal registry).
3. Trigger on-demand pre-deploy backup if change risk is medium/high.
4. Scale workers down if migration requires strict write ordering.
5. Run DB migrations.
6. Deploy API service (PM2-managed app behind Nginx or container service).
7. Deploy worker service.
8. Deploy realtime service.
9. Reload/restart Nginx and PM2 gracefully (or `docker compose up -d` rollout).
10. Validate Nginx SSL config and active certificate chain.
11. Scale services to target count.
12. Run smoke checks.

## 5. Smoke Check List

1. `GET /health` returns healthy.
2. Login + refresh token works.
3. Create dispatch request and verify dispatch worker picks it up.
4. Rider accept dispatch request flow succeeds for one rider only.
5. Order status change and log creation works.
6. Trip end guard works.
7. Invoice calculation endpoint works.
8. Socket channels emit and receive expected events.
9. Cached analytics endpoint returns expected payload and invalidates after mutation.
10. Loyalty account and redeem flow return expected balance/ledger updates.
11. Feedback submit/list/resolve flow behaves correctly with expected RBAC.
12. Metrics endpoint and monitoring summary endpoints return expected payloads with correct access controls.
13. Report endpoints and async export jobs return expected status and file formats.
14. HTTP traffic redirects to HTTPS and certificate chain validates.

## 6. Observability During Rollout

Watch:

1. 5xx rate
2. p95 latency
3. queue backlog
4. lock contention rate for dispatch request accept
5. websocket connection errors
6. cache hit ratio and cache error rate
7. metrics scrape success rate and telemetry ingest delay
8. queue delay and websocket fan-out p95 against release baseline

Abort thresholds:

1. sustained 5xx > 2%
2. dispatch request accept conflict anomalies above baseline
3. queue backlog growth with no drain trend
4. p95 latency regression > 20% against approved baseline profile without waiver

## 7. Rollback Procedure

1. Stop traffic to new version.
2. Re-route to previous stable version.
3. Stop new workers.
4. Evaluate migration rollback policy:
   - if backward-compatible migration: keep schema, rollback app only
   - if destructive migration: execute tested rollback script
5. Re-run smoke checks on rolled-back version.
6. Publish incident update and next-action plan.
7. Pin previous image digest/tag and redeploy via the same workflow path.
8. If app rollback is insufficient, execute restore process from `docs/operations/BACKUP_AND_RECOVERY.md`.

## 8. Data Transition Safety

1. Keep legacy backend snapshot/tag before cutover.
2. Keep DB backup before each production migration.
3. For risky schema changes, use expand-contract migrations.
4. Make writes idempotent during partial rollout windows.

## 9. Post-Deployment Checklist

1. Verify error rates and business metrics for 30-60 minutes.
2. Verify dispatch throughput and acceptance SLA.
3. Verify invoice/report jobs.
4. Verify loyalty ledger growth and redemption success/error ratios.
5. Verify feedback creation volume, escalation queue health, and resolution success ratio.
6. Verify monitoring dashboards and active alert rules are green.
7. Verify report-export queue health and successful artifact generation ratio.
8. Verify no critical regression against latest approved performance baseline report.
9. Close deployment window and record outcomes.
