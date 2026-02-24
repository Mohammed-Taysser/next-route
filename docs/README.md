# NextRoute Docs Pack

This folder is the pre-build documentation set for the Node implementation.

## Documents

- `docs/architecture/ARD.md`: Application Architecture Document for Node.
- `docs/architecture/ERD.md`: Entity Relationship Diagram, table-level notes, and schema constraints.
- `docs/contracts/API_CONTRACT_SNAPSHOT.md`: API surface and behavioral contract snapshot to preserve.
- `docs/OPENAPI.yaml`: OpenAPI baseline spec for contract implementation.
- `docs/contracts/PARITY_MATRIX.md`: Prefilled endpoint parity matrix between snapshot contract and OpenAPI.
- `docs/architecture/BUSINESS_LOGIC_AUDIT.md`: Final audit of extracted business logic before deleting legacy backend code.
- `docs/architecture/IMPLEMENTATION_DECISIONS.md`: Decision log template to lock open contracts.
- `docs/architecture/POSTGIS_IMPLEMENTATION.md`: Geospatial implementation guide (why PostGIS, installation, migration, query/index strategy, and rollout checklist).
- `docs/contracts/RBAC_MATRIX.md`: Role and permission matrix by endpoint family.
- `docs/domain/STATE_MACHINES.md`: State transition rules for order/dispatchRequest/trip/availability.
- `docs/domain/RIDER_SELECTION_AND_CONCURRENCY.md`: Rider selection strategies, nearest-rider approach, and race-condition mitigations.
- `docs/contracts/SERIALIZER_GUIDE.md`: Standard pattern for building request/response serializers in Node.
- `docs/reference/CODE_CONVENTIONS.md`: Module-level code conventions including the `*.projection.ts` placement pattern.
- `docs/reference/ERROR_CATALOG.md`: Standard API error model and domain-specific error codes.
- `docs/reference/ERROR_CODES_REFERENCE.md`: Flat grouped reference of all currently implemented error codes from source constants.
- `docs/reference/RUNTIME_BEHAVIOR.md`: Runtime middleware/serialization behavior (request IDs, API version resolution, BigInt JSON conversion, response envelope, search defaults).
- `docs/reference/DELETE_CONSTRAINT_VALIDATION.md`: Pre-delete dependency checks, `RESOURCE_IN_USE` behavior, and dependency-depth coverage matrix.
- `docs/reference/FK_DEPENDENCY_DISCOVERY.md`: PostgreSQL metadata-driven FK graph discovery, recursive depth traversal, and dynamic delete dependency checks.
- `docs/contracts/EVENT_CONTRACTS.md`: Queue and socket event payload contracts and rules.
- `docs/domain/AUTH_AND_IDENTITY.md`: Login, social auth, MFA, device tracking, and switch-user contracts.
- `docs/domain/AUDIT_LOGGING.md`: Unified audit log model for API, worker, and system actions.
- `docs/operations/ENV_AND_CONFIG.md`: Environment variables and runtime config references.
- `docs/domain/LOCALIZATION_I18N.md`: Locale resolution and translation rules (`en`, `ar`).
- `docs/contracts/API_VERSIONING.md`: Path + header versioning policy and compatibility rules.
- `docs/domain/CACHING_LAYER.md`: API-only cache strategy for this phase, keying, TTLs, and invalidation rules.
- `docs/domain/LOYALTY_PROGRAM.md`: Loyalty points accrual, redemption, and ledger/audit contract.
- `docs/domain/CUSTOMER_FEEDBACK_SYSTEM.md`: Customer feedback submission, moderation, and resolution contract.
- `docs/domain/REPORTING_SYSTEM.md`: Reporting queries plus export behavior (`json`, `csv`, `xlsx`) and async job lifecycle.
- `docs/operations/PERFORMANCE_MONITORING.md`: Runtime metrics, dashboards, and alerting contract.
- `docs/operations/PERFORMANCE_TESTING.md`: Load/stress/spike/soak workload profiles, release gates, and reporting contract.
- `docs/operations/TEST_STRATEGY.md`: Test coverage strategy and required scenarios.
- `docs/operations/SLOS_AND_CAPACITY.md`: SLOs, capacity assumptions, and alert thresholds.
- `docs/reference/SEQUENCE_DIAGRAMS.md`: End-to-end flow sequence diagrams.
- `docs/operations/RISK_REGISTER.md`: Top delivery and technical risks with mitigations.
- `docs/architecture/QA_BUSINESS_RULES.md`: Entity-based business Q&A and decision checklist before feature freeze.
- `docs/architecture/MULTI_TENANCY.md`: Multi-tenant model, isolation rules, and migration contract.
- `docs/architecture/SOFT_DELETE_PLAN.md`: Soft-delete implementation phases, schema pattern, read/write policy, and rollout checklist.
- `docs/operations/DEVOPS.md`: Docker/Compose, Nginx/PM2, and GitHub Actions CI/CD baseline.
- `docs/operations/DEPLOYMENT_RUNBOOK.md`: Production deployment and rollback procedure.
- `docs/operations/BACKUP_AND_RECOVERY.md`: Backup policy, restore steps, retention, and drill process.
- `docs/operations/SSL_CONFIGURATION.md`: HTTPS/TLS configuration, certificate rotation, and SSL validation checks.
- `docs/operations/TROUBLESHOOTING.md`: Failure diagnosis playbook for platform, event flow, and business errors.
- `docs/domain/SEEDING.md`: Seed strategy and run instructions for dev/test data.
- `docs/operations/SCRIPTS_ARCHIVE.md`: Docs-only mapping for removed script implementations.

## Intended usage

1. Review `docs/architecture/BUSINESS_LOGIC_AUDIT.md` and confirm no missing rules.
2. Use `docs/architecture/ERD.md` to create Prisma schema and migrations.
3. Use `docs/architecture/ARD.md` to scaffold services/modules/workers.
4. Apply geospatial setup from `docs/architecture/POSTGIS_IMPLEMENTATION.md` before nearest-rider or geofence features.
5. Lock parity with `docs/contracts/API_CONTRACT_SNAPSHOT.md`, `docs/OPENAPI.yaml`, and `docs/contracts/PARITY_MATRIX.md`.
6. Implement auth and session controls from `docs/domain/AUTH_AND_IDENTITY.md`.
7. Lock authorization with `docs/contracts/RBAC_MATRIX.md`.
8. Implement transitions from `docs/domain/STATE_MACHINES.md`.
9. Implement rider dispatch rules from `docs/domain/RIDER_SELECTION_AND_CONCURRENCY.md`.
10. Standardize API payload mapping with `docs/contracts/SERIALIZER_GUIDE.md`.
11. Apply coding conventions from `docs/reference/CODE_CONVENTIONS.md`.
12. Standardize failures with `docs/reference/ERROR_CATALOG.md`.
13. Lock runtime response/middleware contracts from `docs/reference/RUNTIME_BEHAVIOR.md`.
14. Validate delete dependency behavior with `docs/reference/DELETE_CONSTRAINT_VALIDATION.md`.
15. Use `docs/reference/FK_DEPENDENCY_DISCOVERY.md` when you need dynamic FK/depth discovery beyond hard-coded validators.
16. Implement audit middleware/storage/query policy from `docs/domain/AUDIT_LOGGING.md`.
17. Implement queue/socket payloads from `docs/contracts/EVENT_CONTRACTS.md`.
18. Configure runtime via `docs/operations/ENV_AND_CONFIG.md`.
19. Implement localization middleware and message keys from `docs/domain/LOCALIZATION_I18N.md`.
20. Apply versioning policy from `docs/contracts/API_VERSIONING.md`.
21. Implement caching from `docs/domain/CACHING_LAYER.md`.
22. Implement loyalty from `docs/domain/LOYALTY_PROGRAM.md`.
23. Implement customer feedback from `docs/domain/CUSTOMER_FEEDBACK_SYSTEM.md`.
24. Implement reporting and export behavior from `docs/domain/REPORTING_SYSTEM.md`.
25. Implement metrics and alerting from `docs/operations/PERFORMANCE_MONITORING.md`.
26. Define load gates from `docs/operations/PERFORMANCE_TESTING.md`.
27. Execute validation via `docs/operations/TEST_STRATEGY.md`.
28. Validate SLOs and capacity with `docs/operations/SLOS_AND_CAPACITY.md`.
29. Use `docs/reference/SEQUENCE_DIAGRAMS.md` as flow reference while implementing modules.
30. Track risks from `docs/operations/RISK_REGISTER.md`.
31. Resolve open business questions and sign-offs from `docs/architecture/QA_BUSINESS_RULES.md`.
32. Bootstrap dev/test datasets from `docs/domain/SEEDING.md`.
33. Apply tenant isolation and migration rules from `docs/architecture/MULTI_TENANCY.md`.
34. Apply DevOps, deployment, backup, and SSL docs: `docs/operations/DEVOPS.md`, `docs/operations/DEPLOYMENT_RUNBOOK.md`, `docs/operations/BACKUP_AND_RECOVERY.md`, `docs/operations/SSL_CONFIGURATION.md`.
35. Use `docs/operations/TROUBLESHOOTING.md` during integration and incident triage.
36. Use `docs/operations/SCRIPTS_ARCHIVE.md` for script-equivalent behavior specs.
37. Import `docs/OPENAPI.yaml` directly into Postman when collection refresh is needed.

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

- `Where are auth docs now?` Use `docs/domain/AUTH_AND_IDENTITY.md` for social login, MFA, device tracking, and switch-user.
- `Where are export format rules now?` Use `docs/domain/REPORTING_SYSTEM.md` section `Export Formats and Limits`.
- `Where is naming guidance?` Use camelCase across app/domain/API/database fields unless external integrations require otherwise.
