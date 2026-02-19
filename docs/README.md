# Trust Delivery Docs Pack

This folder is the pre-build documentation set for the Node implementation.

## Documents

- `docs/ARD.md`: Application Architecture Document for Node.
- `docs/ERD.md`: Entity Relationship Diagram and table-level notes.
- `docs/AUDIT_LOGGING.md`: Unified audit log model for API, worker, and system actions.
- `docs/API_CONTRACT_SNAPSHOT.md`: API surface and behavioral contract snapshot to preserve.
- `docs/PARITY_MATRIX.md`: Prefilled endpoint parity matrix between snapshot contract and OpenAPI.
- `docs/BUSINESS_LOGIC_AUDIT.md`: Final audit of extracted business logic before deleting legacy backend code.
- `docs/IMPLEMENTATION_DECISIONS.md`: Decision log template to lock open contracts.
- `docs/RIDER_SELECTION_AND_CONCURRENCY.md`: Rider selection strategies, nearest-rider approach, and race-condition mitigations.
- `docs/SERIALIZER_GUIDE.md`: Standard pattern for building request/response serializers in Node.
- `docs/OPENAPI.yaml`: OpenAPI baseline spec for contract implementation.
- `docs/RBAC_MATRIX.md`: Role and permission matrix by endpoint family.
- `docs/STATE_MACHINES.md`: State transition rules for order/request/trip/availability.
- `docs/ERROR_CATALOG.md`: Standard API error model and domain-specific error codes.
- `docs/ENV_AND_CONFIG.md`: Environment variables and runtime config references.
- `docs/TEST_STRATEGY.md`: Test coverage strategy and required scenarios.
- `docs/DEPLOYMENT_RUNBOOK.md`: Production deployment and rollback procedure.
- `docs/DEVOPS.md`: Docker/Compose, Nginx/PM2, and GitHub Actions CI/CD baseline.
- `docs/BACKUP_AND_RECOVERY.md`: Backup policy, restore steps, retention, and drill process.
- `docs/SSL_CONFIGURATION.md`: HTTPS/TLS configuration, certificate rotation, and SSL validation checks.
- `docs/TROUBLESHOOTING.md`: Failure diagnosis playbook for platform, event flow, and business errors.
- `docs/EVENT_CONTRACTS.md`: Queue and socket event payload contracts and rules.
- `docs/DATA_TRANSITION_PLAN.md`: Data migration/backfill and parity validation plan.
- `docs/API_EXAMPLES.md`: Ready request/response examples for critical endpoints.
- `docs/SCHEMA_CONSTRAINTS.md`: DB constraints, indexes, and integrity rules.
- `docs/SLOS_AND_CAPACITY.md`: SLOs, capacity assumptions, and alert thresholds.
- `docs/SEQUENCE_DIAGRAMS.md`: End-to-end flow sequence diagrams.
- `docs/GLOSSARY.md`: Shared domain terms.
- `docs/RISK_REGISTER.md`: Top delivery and technical risks with mitigations.
- `docs/LOCALIZATION_I18N.md`: Locale resolution and translation rules (`en`, `ar`).
- `docs/API_VERSIONING.md`: Path + header versioning policy and compatibility rules.
- `docs/OAUTH_SOCIAL_LOGIN.md`: OAuth/social auth contract for Google, Facebook, and GitHub.
- `docs/MFA.md`: Multi-factor authentication flows, contracts, and security requirements.
- `docs/DEVICE_TRACKING.md`: Logged device/session tracking contract and session revoke flows.
- `docs/CACHING_LAYER.md`: API-only cache strategy for this phase, keying, TTLs, and invalidation rules.
- `docs/LOYALTY_PROGRAM.md`: Loyalty points accrual, redemption, and ledger/audit contract.
- `docs/CUSTOMER_FEEDBACK_SYSTEM.md`: Customer feedback submission, moderation, and resolution contract.
- `docs/PERFORMANCE_MONITORING.md`: Runtime metrics, dashboards, and alerting contract.
- `docs/PERFORMANCE_TESTING.md`: Load/stress/spike/soak workload profiles, release gates, and reporting contract.
- `docs/REPORTING_SYSTEM.md`: Report query, export job lifecycle, and reporting governance contract.
- `docs/NAMING_CONVENTIONS.md`: Contract naming standards (`camelCase`) and allowed exceptions.
- `docs/EXPORT_FORMATS.md`: Export format contract (`json`, `csv`, `xlsx`).
- `docs/MULTI_TENANCY.md`: Multi-tenant model, isolation rules, and migration contract.
- `docs/SEEDING.md`: Seed strategy and run instructions for dev/test data.
- `docs/POSTMAN_GENERATION.md`: Generate Postman collection from OpenAPI contract.
- `docs/SCRIPTS_ARCHIVE.md`: Docs-only mapping for removed script implementations.
- `docs/QA.md`: Frequently asked implementation and business questions.

## Intended usage

1. Review `docs/BUSINESS_LOGIC_AUDIT.md` and confirm no missing rules.
2. Use `docs/ERD.md` to create Prisma schema and migrations.
3. Use `docs/ARD.md` to scaffold services/modules/workers.
4. Implement audit middleware/storage/query policy from `docs/AUDIT_LOGGING.md`.
5. Use `docs/API_CONTRACT_SNAPSHOT.md`, `docs/OPENAPI.yaml`, and `docs/PARITY_MATRIX.md` to lock parity before contract tests.
6. Lock security and roles via `docs/RBAC_MATRIX.md`.
7. Implement transitions from `docs/STATE_MACHINES.md`.
8. Standardize failures with `docs/ERROR_CATALOG.md`.
9. Configure runtime via `docs/ENV_AND_CONFIG.md`.
10. Execute validation via `docs/TEST_STRATEGY.md`.
11. Release safely using `docs/DEPLOYMENT_RUNBOOK.md`.
12. Use `docs/TROUBLESHOOTING.md` for incident triage and business error diagnosis.
13. Implement queue/socket payloads from `docs/EVENT_CONTRACTS.md`.
14. Plan and validate migration with `docs/DATA_TRANSITION_PLAN.md`.
15. Apply DB hardening from `docs/SCHEMA_CONSTRAINTS.md`.
16. Use `docs/API_EXAMPLES.md` for quick API verification.
17. Implement localization middleware and message keys from `docs/LOCALIZATION_I18N.md`.
18. Apply versioning policy from `docs/API_VERSIONING.md`.
19. Implement OAuth/social login from `docs/OAUTH_SOCIAL_LOGIN.md`.
20. Implement MFA from `docs/MFA.md`.
21. Implement logged-device tracking from `docs/DEVICE_TRACKING.md`.
22. Implement caching from `docs/CACHING_LAYER.md`.
23. Implement loyalty integration from `docs/LOYALTY_PROGRAM.md`.
24. Implement customer feedback system from `docs/CUSTOMER_FEEDBACK_SYSTEM.md`.
25. Implement performance monitoring from `docs/PERFORMANCE_MONITORING.md`.
26. Execute performance testing from `docs/PERFORMANCE_TESTING.md`.
27. Implement reporting system from `docs/REPORTING_SYSTEM.md`.
28. Apply naming standards from `docs/NAMING_CONVENTIONS.md`.
29. Implement export format behavior from `docs/EXPORT_FORMATS.md`.
30. Bootstrap dev/test datasets from `docs/SEEDING.md`.
31. Regenerate collection with `docs/POSTMAN_GENERATION.md`.
32. Apply DevOps baseline from `docs/DEVOPS.md`.
33. Apply backup and restore operations from `docs/BACKUP_AND_RECOVERY.md`.
34. Apply SSL/TLS setup and renewal policy from `docs/SSL_CONFIGURATION.md`.
35. Use `docs/QA.md` for quick decision alignment during implementation.
36. Use `docs/SCRIPTS_ARCHIVE.md` as the source for script-equivalent behavior specs.
37. Apply tenant isolation and migration rules from `docs/MULTI_TENANCY.md`.
