# Backup and Recovery

## 1. Purpose

Define a repeatable backup and recovery procedure for the Node platform to prevent data loss and reduce recovery time during incidents.

## 2. Scope

In scope:

1. PostgreSQL data backup and restore.
2. Redis persistence backup and restore.
3. Local server file backup (`uploads`, report exports, temp artifacts when required).
4. Backup integrity validation and restore drills.

Out of scope:

1. Cloud-provider managed backup implementation details.
2. Application-level business reconciliation after restore.

## 3. Recovery Targets (Initial)

1. `RPO` (max acceptable data loss): 15 minutes for operational DB data.
2. `RTO` (max acceptable restore time): 2 hours for full platform recovery.

Tune these targets after first production month based on load and incident history.

## 4. What Must Be Backed Up

1. PostgreSQL:
   - all application schemas/tables (including audit and reporting job tables)
   - migration metadata table(s)

2. Redis:
   - queue/pending job state and cache persistence snapshots (`RDB`/`AOF` according to policy)

3. Filesystem data (server-local):
   - `UPLOAD_ROOT` (receipts and media)
   - `EXPORT_TMP_DIR` or long-lived export output directory if used for downloadable files

4. Runtime configuration metadata:
   - non-secret deploy config manifest (image tag, compose files, enabled feature flags)
   - secret references (not secret values) from secret manager/inventory

## 5. Backup Schedule

Baseline schedule:

1. PostgreSQL full backup: daily.
2. PostgreSQL incremental/WAL archive: every 5-15 minutes.
3. Redis snapshot backup: hourly.
4. Upload/export directory incremental backup: hourly.
5. Backup metadata manifest and checksum index: each backup run.

## 6. Retention Policy

1. Daily backups retained: 14 days.
2. Weekly backups retained: 8 weeks.
3. Monthly backups retained: 12 months.
4. Keep at least one copy off-host/off-site.

## 7. Storage and Security Rules

1. Encrypt backups at rest and in transit.
2. Restrict backup bucket/path access to least privilege.
3. Never commit backup files to this repository.
4. Keep checksum/signature file per backup artifact.
5. Keep immutable backup copy for ransomware safety.

## 8. Backup Steps (Operational)

## 8.1 PostgreSQL (containerized)

Example:

```bash
timestamp="$(date -u +%Y%m%dT%H%M%SZ)"
mkdir -p /var/backups/next-route/postgres
docker compose -f docker-compose.prod.yml exec -T postgres \
  pg_dump -U next-route -d next-route -Fc \
  > "/var/backups/next-route/postgres/next-route_${timestamp}.dump"
```

## 8.2 Redis (containerized)

Example:

```bash
timestamp="$(date -u +%Y%m%dT%H%M%SZ)"
mkdir -p /var/backups/next-route/redis
docker compose -f docker-compose.prod.yml exec -T redis redis-cli BGSAVE
docker cp "$(docker compose -f docker-compose.prod.yml ps -q redis)":/data/dump.rdb \
  "/var/backups/next-route/redis/redis_${timestamp}.rdb"
```

## 8.3 Local files (`uploads`, exports)

Example:

```bash
timestamp="$(date -u +%Y%m%dT%H%M%SZ)"
mkdir -p /var/backups/next-route/files
tar -czf "/var/backups/next-route/files/files_${timestamp}.tar.gz" \
  storage/uploads storage/tmp
```

## 8.4 Integrity metadata

Example:

```bash
cd /var/backups/next-route
find . -type f -name "*.dump" -o -name "*.rdb" -o -name "*.tar.gz" | sort | \
  xargs sha256sum > "checksums_${timestamp}.sha256"
```

## 9. Restore Steps (Staging First)

Always restore in staging before production rollback/cutover.

## 9.1 PostgreSQL restore

```bash
createdb -U next-route next-route_restore
pg_restore -U next-route -d next-route_restore /path/to/next-route_*.dump
```

Validation:

1. row counts for critical tables (`orders`, `requests`, `trips`, `auditLog`).
2. latest timestamp freshness for operational tables.

## 9.2 Redis restore

1. Stop API/worker writers.
2. Replace Redis persistence file with selected snapshot (`dump.rdb`/AOF set).
3. Start Redis and verify keyspace/queue integrity.

## 9.3 File restore

```bash
tar -xzf /path/to/files_*.tar.gz -C /
```

Validation:

1. sample upload/download path is readable.
2. report artifact links resolve for non-expired jobs.

## 9.4 Production cut-in after restore

1. Keep application in maintenance/read-only mode until validation passes.
2. Run smoke checks from `docs/operations/DEPLOYMENT_RUNBOOK.md`.
3. Re-enable workers and realtime services gradually.

## 10. Verification and Drill Policy

1. Daily: verify backup job success + artifact checksum.
2. Weekly: restore one recent backup to staging and run smoke tests.
3. Monthly: full disaster-recovery drill including DB + Redis + files + app rollout.
4. Record drill result, elapsed time, and gaps in incident log.

## 11. Failure Handling

If backup fails:

1. alert on-call immediately.
2. retry once automatically.
3. open incident if two consecutive runs fail.
4. block risky migrations/deployments until backup health is restored.

If restore fails:

1. stop rollout.
2. switch to previous known-good backup set.
3. escalate to DB/DevOps owner and incident commander.

## 12. References

1. `docs/operations/DEPLOYMENT_RUNBOOK.md`
2. `docs/operations/DEVOPS.md`
3. `docs/operations/ENV_AND_CONFIG.md`
4. `docs/operations/TROUBLESHOOTING.md`
