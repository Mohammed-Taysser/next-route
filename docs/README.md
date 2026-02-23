# NextRoute Docs Pack

This folder is the pre-build documentation set for the Node implementation.

## Documents

- `docs/ARD.md`: Application Architecture Document for Node.
- `docs/ERD.md`: Entity Relationship Diagram, table-level notes, and schema constraints.
- `docs/API_CONTRACT_SNAPSHOT.md`: API surface and behavioral contract snapshot to preserve.
- `docs/OPENAPI.yaml`: OpenAPI baseline spec for contract implementation.
- `docs/PARITY_MATRIX.md`: Prefilled endpoint parity matrix between snapshot contract and OpenAPI.
- `docs/BUSINESS_LOGIC_AUDIT.md`: Final audit of extracted business logic before deleting legacy backend code.
- `docs/IMPLEMENTATION_DECISIONS.md`: Decision log template to lock open contracts.
- `docs/RBAC_MATRIX.md`: Role and permission matrix by endpoint family.
- `docs/STATE_MACHINES.md`: State transition rules for order/dispatchRequest/trip/availability.
- `docs/RIDER_SELECTION_AND_CONCURRENCY.md`: Rider selection strategies, nearest-rider approach, and race-condition mitigations.
- `docs/SERIALIZER_GUIDE.md`: Standard pattern for building request/response serializers in Node.
- `docs/ERROR_CATALOG.md`: Standard API error model and domain-specific error codes.
- `docs/ERROR_CODES_REFERENCE.md`: Flat grouped reference of all currently implemented error codes from source constants.
- `docs/EVENT_CONTRACTS.md`: Queue and socket event payload contracts and rules.
- `docs/AUTH_AND_IDENTITY.md`: Login, social auth, MFA, device tracking, and switch-user contracts.
- `docs/AUDIT_LOGGING.md`: Unified audit log model for API, worker, and system actions.
- `docs/ENV_AND_CONFIG.md`: Environment variables and runtime config references.
- `docs/LOCALIZATION_I18N.md`: Locale resolution and translation rules (`en`, `ar`).
- `docs/API_VERSIONING.md`: Path + header versioning policy and compatibility rules.
- `docs/CACHING_LAYER.md`: API-only cache strategy for this phase, keying, TTLs, and invalidation rules.
- `docs/LOYALTY_PROGRAM.md`: Loyalty points accrual, redemption, and ledger/audit contract.
- `docs/CUSTOMER_FEEDBACK_SYSTEM.md`: Customer feedback submission, moderation, and resolution contract.
- `docs/REPORTING_SYSTEM.md`: Reporting queries plus export behavior (`json`, `csv`, `xlsx`) and async job lifecycle.
- `docs/PERFORMANCE_MONITORING.md`: Runtime metrics, dashboards, and alerting contract.
- `docs/PERFORMANCE_TESTING.md`: Load/stress/spike/soak workload profiles, release gates, and reporting contract.
- `docs/TEST_STRATEGY.md`: Test coverage strategy and required scenarios.
- `docs/SLOS_AND_CAPACITY.md`: SLOs, capacity assumptions, and alert thresholds.
- `docs/SEQUENCE_DIAGRAMS.md`: End-to-end flow sequence diagrams.
- `docs/RISK_REGISTER.md`: Top delivery and technical risks with mitigations.
- `docs/QA_BUSINESS_RULES.md`: Entity-based business Q&A and decision checklist before feature freeze.
- `docs/MULTI_TENANCY.md`: Multi-tenant model, isolation rules, and migration contract.
- `docs/SOFT_DELETE_PLAN.md`: Soft-delete implementation phases, schema pattern, read/write policy, and rollout checklist.
- `docs/DEVOPS.md`: Docker/Compose, Nginx/PM2, and GitHub Actions CI/CD baseline.
- `docs/DEPLOYMENT_RUNBOOK.md`: Production deployment and rollback procedure.
- `docs/BACKUP_AND_RECOVERY.md`: Backup policy, restore steps, retention, and drill process.
- `docs/SSL_CONFIGURATION.md`: HTTPS/TLS configuration, certificate rotation, and SSL validation checks.
- `docs/TROUBLESHOOTING.md`: Failure diagnosis playbook for platform, event flow, and business errors.
- `docs/SEEDING.md`: Seed strategy and run instructions for dev/test data.
- `docs/SCRIPTS_ARCHIVE.md`: Docs-only mapping for removed script implementations.

## Intended usage

1. Review `docs/BUSINESS_LOGIC_AUDIT.md` and confirm no missing rules.
2. Use `docs/ERD.md` to create Prisma schema and migrations.
3. Use `docs/ARD.md` to scaffold services/modules/workers.
4. Lock parity with `docs/API_CONTRACT_SNAPSHOT.md`, `docs/OPENAPI.yaml`, and `docs/PARITY_MATRIX.md`.
5. Implement auth and session controls from `docs/AUTH_AND_IDENTITY.md`.
6. Lock authorization with `docs/RBAC_MATRIX.md`.
7. Implement transitions from `docs/STATE_MACHINES.md`.
8. Implement rider dispatch rules from `docs/RIDER_SELECTION_AND_CONCURRENCY.md`.
9. Standardize API payload mapping with `docs/SERIALIZER_GUIDE.md`.
10. Standardize failures with `docs/ERROR_CATALOG.md`.
11. Implement audit middleware/storage/query policy from `docs/AUDIT_LOGGING.md`.
12. Implement queue/socket payloads from `docs/EVENT_CONTRACTS.md`.
13. Configure runtime via `docs/ENV_AND_CONFIG.md`.
14. Implement localization middleware and message keys from `docs/LOCALIZATION_I18N.md`.
15. Apply versioning policy from `docs/API_VERSIONING.md`.
16. Implement caching from `docs/CACHING_LAYER.md`.
17. Implement loyalty from `docs/LOYALTY_PROGRAM.md`.
18. Implement customer feedback from `docs/CUSTOMER_FEEDBACK_SYSTEM.md`.
19. Implement reporting and export behavior from `docs/REPORTING_SYSTEM.md`.
20. Implement metrics and alerting from `docs/PERFORMANCE_MONITORING.md`.
21. Define load gates from `docs/PERFORMANCE_TESTING.md`.
22. Execute validation via `docs/TEST_STRATEGY.md`.
23. Validate SLOs and capacity with `docs/SLOS_AND_CAPACITY.md`.
24. Use `docs/SEQUENCE_DIAGRAMS.md` as flow reference while implementing modules.
25. Track risks from `docs/RISK_REGISTER.md`.
26. Resolve open business questions and sign-offs from `docs/QA_BUSINESS_RULES.md`.
27. Bootstrap dev/test datasets from `docs/SEEDING.md`.
28. Apply tenant isolation and migration rules from `docs/MULTI_TENANCY.md`.
29. Apply DevOps, deployment, backup, and SSL docs: `docs/DEVOPS.md`, `docs/DEPLOYMENT_RUNBOOK.md`, `docs/BACKUP_AND_RECOVERY.md`, `docs/SSL_CONFIGURATION.md`.
30. Use `docs/TROUBLESHOOTING.md` during integration and incident triage.
31. Use `docs/SCRIPTS_ARCHIVE.md` for script-equivalent behavior specs.
32. Import `docs/OPENAPI.yaml` directly into Postman when collection refresh is needed.

## Glossary

### Core Domain

- `DispatchRequest`: Assignment unit grouping one or more orders for rider offering.
- `Trip`: Execution unit linked to one dispatch request and one or more orders.
- `Turn`: Rider queue order inside a hub; lower turn means earlier offer order.
- `Offer TTL`: Time window in which an offered rider can accept a dispatch request.
- `Active orders`: Orders in operational states (`pending`, `picked`, `onTheWay`).
- `Returned order confirmation`: Store-side confirmation after rider marks an order as returned.

### Financial and Reporting

- `Unfulfilled fee`: Invoice penalty when fulfilled orders are below store monthly minimum.
- `Report window`: Date range used to aggregate report rows.
- `Report export job`: Asynchronous report generation record (`queued|processing|ready|failed|expired`).
- `Report snapshot`: Cached aggregation output for a specific report filter set.

### Auth and Security

- `Auth session`: Server-side record of a logged device/session lifecycle.
- `Revoke others`: Invalidate all active sessions except the current authenticated session.
- `MFA challenge`: Temporary token proving primary auth stage before OTP/recovery verification.
- `Idempotency`: Repeating the same mutation request returns consistent result without duplicate effects.

### Caching and Concurrency

- `Cache-aside`: Read pattern: cache lookup -> DB fallback -> cache backfill.
- `Cache invalidation`: Removing/refreshing cache entries after related successful writes.
- `Stampede`: Many concurrent misses for same key causing repeated expensive DB work.
- `Single-flight lock`: Short lock to ensure one request computes and backfills a hot key.

### Observability and Delivery

- `Parity`: Behavioral equivalence between legacy contract and Node implementation.
- `Golden signals`: Latency, traffic, errors, and saturation.
- `Cardinality`: Count of unique metric label combinations; high cardinality increases cost/noise.
- `Telemetry ingest delay`: Delay between event emission and visibility in monitoring stack.

## Q&A

- `Where are auth docs now?` Use `docs/AUTH_AND_IDENTITY.md` for social login, MFA, device tracking, and switch-user.
- `Where are export format rules now?` Use `docs/REPORTING_SYSTEM.md` section `Export Formats and Limits`.
- `Where is naming guidance?` Use camelCase across app/domain/API/database fields unless external integrations require otherwise.
