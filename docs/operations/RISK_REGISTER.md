# Risk Register

## 1. Current Top Risks

| ID  | Risk                                                                         | Impact | Probability | Mitigation                                                                                  | Owner              |
| --- | ---------------------------------------------------------------------------- | ------ | ----------- | ------------------------------------------------------------------------------------------- | ------------------ |
| R1  | Request accept race creates double assignment                                | High   | Medium      | Redis lock + DB row lock + idempotent accept                                                | Backend            |
| R2  | Queue `turn` corruption during parallel updates                              | High   | Medium      | Transactional updates + periodic reindex + unique partial index                             | Backend            |
| R3  | Contract mismatch with existing clients                                      | High   | Medium      | Freeze OpenAPI and run contract tests                                                       | Backend            |
| R4  | Data transition inconsistencies                                              | High   | Medium      | Data transition plan + parity checks + rollback                                             | Backend/DevOps     |
| R5  | Realtime event drift                                                         | Medium | Medium      | Event contracts + socket integration tests                                                  | Backend            |
| R6  | Missing object-level authorization                                           | High   | Medium      | RBAC matrix + scope checks per role                                                         | Backend            |
| R7  | Export/report performance degradation                                        | Medium | Low         | async export jobs + row caps + index tuning                                                 | Backend            |
| R8  | Stale cached reads due to invalidation gaps                                  | Medium | Medium      | namespace invalidation rules + post-commit emit + cache observability alerts                | Backend            |
| R9  | Loyalty abuse or double-redeem under concurrency                             | High   | Medium      | idempotency keys + account row lock + immutable ledger checks                               | Backend            |
| R10 | Feedback spam or moderation backlog growth                                   | Medium | Medium      | one-feedback-per-order policy + low-rating escalation queue + dashboard/SLA alerts          | Backend/Operations |
| R11 | Observability blind spots hide regressions until incidents escalate          | High   | Medium      | enforce monitoring contract + dashboard reviews + synthetic checks + alert drills           | Backend/Operations |
| R12 | Reporting aggregation mismatch with legacy outputs                           | High   | Medium      | contract tests + golden datasets + parity diff checks before release                        | Backend/Data       |
| R13 | Performance regressions pass unnoticed due to weak/non-repeatable load tests | High   | Medium      | enforce profile-based performance test gates + artifact retention + pre-release soak policy | Backend/Operations |
| R14 | CI/CD or deployment template drift causes blocked or unsafe releases         | High   | Medium      | keep workflow templates versioned + release runbook checks + rollback tag policy            | Backend/DevOps     |
| R15 | Backup gaps or unverified restore path causes data loss during incident      | High   | Medium      | scheduled encrypted backups + off-site copy + monthly restore drill with evidence           | Backend/DevOps     |
| R16 | SSL certificate expiry or misconfiguration causes outage/insecure traffic    | High   | Medium      | automate renewal + expiry alerts + pre-release TLS validation checks                        | Backend/DevOps     |

## 2. Review Cadence

- Weekly review until production cutover.
- Daily review during release week.
