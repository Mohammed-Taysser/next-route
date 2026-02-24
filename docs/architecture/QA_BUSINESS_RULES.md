# Business and Developer Q&A Matrix

## 1. Purpose

Capture high-impact questions that product and engineering teams usually ask before and during implementation.

This file is intentionally broader than business logic only. It includes:

1. business rule decisions
2. developer implementation questions
3. open questions that still need product/tech sign-off

## 2. Status Legend

| Answer provided | Meaning                                                |
| --------------- | ------------------------------------------------------ |
| `Yes`           | Approved decision exists and can be implemented now.   |
| `Partial`       | Direction exists, but details still need confirmation. |
| `No`            | Open question; do not hard-code behavior yet.          |

## 3. Store and Brand

| Question                                                                                       | Answer provided | CurrentAnswer / Decision                                                                           | Risk if Changed                                 |
| ---------------------------------------------------------------------------------------------- | --------------- | -------------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| What happens if a store changes brand after existing orders were created?                      | `Yes`           | Keep a `brand` snapshot on each order/trip at creation time; existing orders keep old brand rules. | Retroactive recalculation and invoice disputes. |
| If new brand has `receiptRequired=true`, should in-progress orders be blocked without receipt? | `Yes`           | No retroactive enforcement; apply only to new orders.                                              | Mid-flow rider/store conflicts.                 |
| If brand changes `maxOrdersPerTrip`, should active trips auto-rebalance?                       | `Yes`           | No auto rebalance; operator-triggered reassignment only.                                           | Dispatch churn and SLA instability.             |
| If store moves to another hub, what about pending requests?                                    | `Yes`           | Existing requests keep original hub snapshot; new requests use new hub.                            | Duplicate notifications or split ownership.     |
| If store is deactivated, what happens to open orders?                                          | `Yes`           | Block new orders; let active orders complete with audit marker.                                    | Forced cancellation financial/support impact.   |
| Should store profile edits update historical invoices?                                         | `Yes`           | No; invoices stay immutable snapshots.                                                             | Reports become non-reproducible.                |
| Should store timezone changes re-evaluate cut-off windows for same-day delivery?               | `No`            | TBD.                                                                                               | Late/early dispatch and SLA breaches.           |

## 4. Orders and Trips

| Question                                                                    | Answer provided | CurrentAnswer / Decision                                                       | Risk if Changed                           |
| --------------------------------------------------------------------------- | --------------- | ------------------------------------------------------------------------------ | ----------------------------------------- |
| Can an order move backward in state (`delivered` -> `onTheWay`)?            | `Yes`           | No backward transitions except explicit privileged correction workflow.        | State corruption and analytics drift.     |
| Can `returned` be set without rider reason?                                 | `Yes`           | No; return reason is mandatory.                                                | Missing root-cause data.                  |
| Can return confirmation happen twice?                                       | `Yes`           | Endpoint must be idempotent; first success writes, repeats return same result. | Duplicate fees/logs.                      |
| If trip ends with active orders, should API force close?                    | `Yes`           | Reject with deterministic error `TRIP_HAS_ACTIVE_ORDERS`.                      | Orphaned orders.                          |
| If trip rider changes mid-trip, should previous route points be reassigned? | `Yes`           | Keep historical route points unchanged; new rider gets subsequent points only. | History tampering.                        |
| Should order assignment be editable after invoice submission?               | `Yes`           | No, except privileged reversal/correction flow with audit.                     | Financial inconsistency.                  |
| Can split-delivery (same order served by multiple riders) be enabled later? | `No`            | TBD.                                                                           | Requires schema + state-machine redesign. |

## 5. Rider and Dispatch

| Question                                                                                     | Answer provided | CurrentAnswer / Decision                                          | Risk if Changed                       |
| -------------------------------------------------------------------------------------------- | --------------- | ----------------------------------------------------------------- | ------------------------------------- |
| Two riders accept the same request at same time. Winner rule?                                | `Yes`           | First successful atomic lock wins; second gets conflict error.    | Double assignment.                    |
| If rider goes offline during offer TTL, retry same rider or next?                            | `Yes`           | Move to next rider after TTL expires and log timeout event.       | SLA delay if re-trying offline rider. |
| If rider toggles unavailable while on trip, remove trip assignment?                          | `Yes`           | No; affects future offers only.                                   | In-flight trip instability.           |
| If hub queue has gaps in `turn`, when reindex?                                               | `Yes`           | Reindex on queue mutation (`add/remove/accept/endShift`).         | Starvation and unfairness.            |
| If rider shift ends during pending offer, can rider still accept?                            | `Yes`           | Reject accept after `shiftEndAt`; record reason in dispatch log.  | Payroll/policy disputes.              |
| Nearest rider vs queue turn priority?                                                        | `Yes`           | Queue turn first, nearest rider tie-break inside eligible subset. | Fairness/SLA drift.                   |
| Should dispatch strategy be per-tenant configurable (`queueFirst`, `distanceFirst`, hybrid)? | `Partial`       | Supported conceptually; config contract not finalized yet.        | Cross-tenant behavior mismatch.       |

## 6. Pricing and Invoicing

| Question                                                                | Answer provided | CurrentAnswer / Decision                                                                    | Risk if Changed                                   |
| ----------------------------------------------------------------------- | --------------- | ------------------------------------------------------------------------------------------- | ------------------------------------------------- |
| Price list changed after order creation; which fee is billed?           | `Yes`           | Snapshot fee at order creation.                                                             | Invoice total drift.                              |
| Monthly minimum target changes mid-month; penalty baseline?             | `Yes`           | Use month-start snapshot per store/month.                                                   | Disputes on dynamic recalculation.                |
| Can a delivered order be invoiced twice?                                | `Yes`           | No; unique relation between order and invoice line.                                         | Overbilling risk.                                 |
| Should canceled/returned orders count toward monthly minimum?           | `Yes`           | No; count fulfilled delivered orders only.                                                  | KPI/fee behavior shifts.                          |
| If invoice submitted, can included orders be edited?                    | `Yes`           | No; use reversal/credit-note flow.                                                          | Broken auditability.                              |
| Export amount rounding policy?                                          | `Partial`       | Fixed 2-decimal policy required; final rounding mode still pending (`halfUp` vs `bankers`). | Mismatch across report channels.                  |
| Who owns tax rule configuration per tenant and who can approve changes? | `No`            | TBD.                                                                                        | Compliance risk and uncontrolled pricing changes. |

## 7. Auth, Session, and Access

| Question                                                                        | Answer provided | CurrentAnswer / Decision                                                                  | Risk if Changed                 |
| ------------------------------------------------------------------------------- | --------------- | ----------------------------------------------------------------------------------------- | ------------------------------- |
| User blocked while logged in; active sessions behavior?                         | `Yes`           | Revoke all active sessions immediately.                                                   | Security exposure.              |
| Max sessions exceeded on login; reject or evict oldest?                         | `Yes`           | Default reject with `AUTH_SESSION_LIMIT_EXCEEDED`; optional policy flag can evict oldest. | Unexpected logout behavior.     |
| `switchUser` allowed roles?                                                     | `Yes`           | `SUPER_ADMIN` only, reason required, full audit trail.                                    | Privilege abuse.                |
| Can user revoke current session via single-session endpoint?                    | `Yes`           | Allowed; return warning that current token becomes invalid.                               | UX confusion without warning.   |
| Reset token reuse allowed?                                                      | `Yes`           | No; one-time token with TTL.                                                              | Account takeover risk.          |
| Social login with unverified provider email?                                    | `Yes`           | Reject auto-link/login unless provider email is verified.                                 | Identity collision risk.        |
| Should MFA be mandatory for privileged roles (`ADMIN`, `SUPER_ADMIN`, finance)? | `No`            | TBD.                                                                                      | Elevated account takeover risk. |

## 8. Reporting and Export

| Question                                                             | Answer provided | CurrentAnswer / Decision                                         | Risk if Changed                        |
| -------------------------------------------------------------------- | --------------- | ---------------------------------------------------------------- | -------------------------------------- |
| If source data changes while async export job is running?            | `Yes`           | Job uses fixed filter window + snapshot timestamp.               | Non-deterministic exports.             |
| Maximum report date window allowed?                                  | `Yes`           | Enforce hard cap with deterministic validation error.            | DB load spikes/timeouts.               |
| Should export files persist forever?                                 | `Yes`           | No; retention window + expiry state transition.                  | Storage/compliance issues.             |
| Can user download another tenant/store report by job id?             | `Yes`           | No; strict tenant/role ownership checks.                         | Data leakage.                          |
| Should CSV/XLSX column order be stable across releases?              | `Yes`           | Yes; contract-level stability except major version bump.         | BI integration breakage.               |
| If export generation fails, auto-retry count?                        | `Yes`           | Bounded retries with idempotent job key, then terminal `failed`. | Duplicate/unbounded jobs.              |
| Do we need signed download URLs or direct authenticated stream only? | `No`            | TBD.                                                             | File exposure or operational overhead. |

## 9. Loyalty

| Question                                                                         | Answer provided | CurrentAnswer / Decision                                        | Risk if Changed                         |
| -------------------------------------------------------------------------------- | --------------- | --------------------------------------------------------------- | --------------------------------------- |
| Earn points at which order state?                                                | `Yes`           | On `delivered` only.                                            | Abuse if rewarded too early.            |
| Can points balance go negative?                                                  | `Yes`           | No; service and DB guard must enforce non-negative balance.     | Financial liability mismatch.           |
| If reward cost changes, old redemptions behavior?                                | `Yes`           | Apply cost at redemption time; keep snapshot on redemption row. | Retroactive ambiguity.                  |
| Can admin adjust points without reason?                                          | `Yes`           | No; reason required, bounded adjustments, audited.              | Fraud/compliance risk.                  |
| How to handle points expiry?                                                     | `Yes`           | Scheduled immutable ledger entry (`expire`).                    | Invisible balance drop if not ledgered. |
| Idempotency for redeem/adjust endpoints?                                         | `Yes`           | Required with payload mismatch conflict handling.               | Double redemption risk.                 |
| Should loyalty ledger support compensating entries only (no hard delete/update)? | `No`            | TBD.                                                            | Forensic/accounting issues.             |

## 10. Feedback and Moderation

| Question                                                           | Answer provided | CurrentAnswer / Decision                                           | Risk if Changed                        |
| ------------------------------------------------------------------ | --------------- | ------------------------------------------------------------------ | -------------------------------------- |
| Who can submit feedback?                                           | `Yes`           | Order owner only, once per order.                                  | Spam/duplication.                      |
| Editable feedback window?                                          | `Yes`           | Time-limited edit window; after expiry, read-only.                 | Historical integrity loss.             |
| Low rating auto-action?                                            | `Yes`           | Queue escalation for human review; no immediate automatic penalty. | Unfair penalties.                      |
| Who can resolve feedback?                                          | `Yes`           | Admin/operator roles with resolution note.                         | Moderation bypass risk.                |
| Can resolved feedback be reopened?                                 | `Yes`           | Privileged reopen action only, with audit trail.                   | Inconsistent support handling.         |
| Should feedback affect rider rating instantly?                     | `Yes`           | Async aggregate update to avoid request latency spikes.            | Latency regression.                    |
| Should abusive language detection block publish or soft-flag only? | `No`            | TBD.                                                               | Moderation backlog or false positives. |

## 11. Localization, Versioning, and Tenant Scope

| Question                                                                              | Answer provided | CurrentAnswer / Decision                                         | Risk if Changed                     |
| ------------------------------------------------------------------------------------- | --------------- | ---------------------------------------------------------------- | ----------------------------------- |
| Should machine error `code` be localized?                                             | `Yes`           | No; localize message text only.                                  | Client parsing breakage.            |
| Header version and path version mismatch behavior?                                    | `Yes`           | Reject with `API_VERSION_MISMATCH`.                              | Hidden contract drift.              |
| Tenant scope in cache keys required?                                                  | `Yes`           | Yes for all tenant-scoped reads/writes.                          | Cross-tenant cache leakage.         |
| Missing translation key fallback?                                                     | `Yes`           | Fallback locale `en`, then key-as-text in non-prod only.         | Broken UX in localized apps.        |
| API major version deprecation policy?                                                 | `Partial`       | Sunset + explicit headers required; timing matrix still pending. | Client outage risk.                 |
| Can tenant admins query global aggregates?                                            | `Yes`           | No unless explicit global permission exists.                     | Data leakage.                       |
| Should language be resolved by user profile, request header, or both with precedence? | `No`            | TBD.                                                             | Inconsistent localization behavior. |

## 12. Audit and Compliance

| Question                                                                    | Answer provided | CurrentAnswer / Decision                                                                                           | Risk if Changed                    |
| --------------------------------------------------------------------------- | --------------- | ------------------------------------------------------------------------------------------------------------------ | ---------------------------------- |
| Which actions are audit-critical?                                           | `Yes`           | Auth, permissions, order/trip transitions, invoice submit, `switchUser`, feedback moderation, loyalty adjustments. | Forensics gaps.                    |
| Should audit writes be best-effort or strict for critical actions?          | `Yes`           | Strict for critical mutations (fail closed on audit failure).                                                      | Non-repudiation risk.              |
| PII in audit payloads allowed?                                              | `Yes`           | Redacted/allowlist only.                                                                                           | Privacy and compliance violations. |
| Audit retention period?                                                     | `Partial`       | Tiered retention with optional cold archive; exact durations pending policy sign-off.                              | Cost/legal exposure.               |
| Correlation id required on all audit rows?                                  | `Yes`           | Yes when request/job context exists.                                                                               | Hard incident reconstruction.      |
| Can audit rows be updated/deleted manually?                                 | `Yes`           | No; append-only except controlled retention jobs.                                                                  | Evidence tampering risk.           |
| Is legal hold flow required to prevent deletion for selected tenants/cases? | `No`            | TBD.                                                                                                               | Legal non-compliance risk.         |

## 13. Data Model and Migrations (Developer)

| Question                                                                   | Answer provided | CurrentAnswer / Decision                                                             | Risk if Changed                                     |
| -------------------------------------------------------------------------- | --------------- | ------------------------------------------------------------------------------------ | --------------------------------------------------- |
| Do we use surrogate IDs only or allow natural keys in business tables?     | `Partial`       | Surrogate IDs preferred; natural keys still allowed for unique business constraints. | Migration and integration complexity.               |
| Are all money amounts stored as decimal/fixed precision (not float)?       | `Yes`           | Yes; fixed precision in DB and serialization.                                        | Financial rounding errors.                          |
| Are status enums strict DB enums or string columns with app validation?    | `Partial`       | Prefer DB enum for critical state machines; final list still evolving.               | Inconsistent status values.                         |
| Do we require soft delete (`deletedAt`) for core entities?                 | `No`            | TBD per entity.                                                                      | Recovery/compliance and query complexity tradeoffs. |
| Migration policy for zero-downtime changes defined?                        | `No`            | TBD; should include expand/backfill/contract sequence.                               | Production downtime risk.                           |
| Naming convention enforcement (`camelCase` app + mapped DB names) defined? | `Partial`       | Direction agreed; lint/CI guard still missing.                                       | Drift in conventions.                               |

## 14. API Contract and Serialization (Developer)

| Question                                                                            | Answer provided | CurrentAnswer / Decision                                                     | Risk if Changed                    |
| ----------------------------------------------------------------------------------- | --------------- | ---------------------------------------------------------------------------- | ---------------------------------- |
| Is response envelope standardized (`data`, `meta`, `error`)?                        | `Partial`       | Pattern exists in docs, but strict enforcement middleware not finalized.     | Inconsistent client integration.   |
| Pagination contract (`cursor` vs `offset`) per endpoint finalized?                  | `No`            | TBD by resource type.                                                        | Breaking API changes later.        |
| Field-level nullability and optionality documented in OpenAPI for all resources?    | `Partial`       | Main entities covered; edge payloads still incomplete.                       | Consumer-side runtime errors.      |
| Array-of-object responses: do we serialize item-by-item through a typed serializer? | `Yes`           | Yes; centralized serializer per entity, avoid ad-hoc mapping in controllers. | Drift and hidden breaking changes. |
| Error catalog mapping (`code` -> HTTP status -> localized message) complete?        | `Partial`       | Core flows complete; advanced modules still pending.                         | Unhandled/ambiguous errors.        |
| Is idempotency contract documented for all mutation endpoints?                      | `No`            | TBD endpoint inventory required.                                             | Duplicate writes in retries.       |

## 15. Queue, Worker, and Concurrency (Developer)

| Question                                                                                      | Answer provided | CurrentAnswer / Decision                                               | Risk if Changed                    |
| --------------------------------------------------------------------------------------------- | --------------- | ---------------------------------------------------------------------- | ---------------------------------- |
| Are job retry/backoff policies standardized across workers?                                   | `Partial`       | Bounded retries expected; per-job policy table still missing.          | Retry storms or dropped jobs.      |
| Is dead-letter queue handling defined?                                                        | `No`            | TBD.                                                                   | Silent job loss.                   |
| Are workers idempotent by contract for at-least-once delivery?                                | `Partial`       | Required for critical jobs, but checklist is not complete.             | Duplicate side effects.            |
| Concurrency lock strategy for dispatch acceptance (`FOR UPDATE`, redis lock, etc.) finalized? | `Partial`       | Atomic DB-first lock direction agreed; fallback lock behavior pending. | Double assignment race conditions. |
| Do we require outbox pattern for event publication after DB commit?                           | `No`            | TBD.                                                                   | Event/data inconsistency.          |
| Is max worker parallelism per queue tied to SLO/capacity model?                               | `No`            | TBD.                                                                   | Overload or underutilization.      |

## 16. Caching and Performance (Developer)

| Question                                                                | Answer provided | CurrentAnswer / Decision                                             | Risk if Changed                     |
| ----------------------------------------------------------------------- | --------------- | -------------------------------------------------------------------- | ----------------------------------- |
| Which endpoints are cache candidates and what TTL policy applies?       | `Partial`       | Read-heavy list endpoints targeted first; full matrix pending.       | Stale data or low hit rate.         |
| Cache key template includes tenant, locale, version, role scope?        | `Yes`           | Yes; all scope dimensions required in key.                           | Data leakage across contexts.       |
| Invalidations event-driven vs TTL-only?                                 | `Partial`       | Hybrid planned; invalidation events not fully enumerated.            | Stale reads after writes.           |
| Should negative caching be allowed for 404 lookups?                     | `No`            | TBD.                                                                 | Repeated DB misses vs stale misses. |
| Is cache observability required (hit ratio, eviction, key cardinality)? | `No`            | TBD.                                                                 | Hard tuning and incident triage.    |
| Large export reads bypass API serializers and stream directly?          | `Partial`       | Streaming path planned; contract for formatting consistency pending. | Memory spikes and timeout risk.     |

## 17. DevOps, Reliability, and Recovery (Developer)

| Question                                                                    | Answer provided | CurrentAnswer / Decision                              | Risk if Changed                           |
| --------------------------------------------------------------------------- | --------------- | ----------------------------------------------------- | ----------------------------------------- |
| Environment layering (`dotenv-flow` with stage overrides) finalized?        | `Yes`           | Yes; staged env files with deterministic precedence.  | Config drift between environments.        |
| Backup RPO/RTO targets defined per data class?                              | `No`            | TBD.                                                  | Undefined disaster recovery expectations. |
| Deployment strategy (`rolling`, `blueGreen`, `canary`) fixed?               | `No`            | TBD.                                                  | Unsafe or inconsistent deploy risk.       |
| Health model (`/health`, `/ready`) contract for liveness/readiness defined? | `Yes`           | Yes; keep both endpoints with scoped checks.          | Poor orchestration behavior.              |
| SSL and reverse proxy baseline hardening documented and tested?             | `Partial`       | Docs exist; automated verification checklist pending. | TLS misconfiguration risk.                |
| Incident response playbook with on-call ownership defined?                  | `No`            | TBD.                                                  | Slow recovery during incidents.           |

## 18. Testing and Release Quality (Developer)

| Question                                                                    | Answer provided | CurrentAnswer / Decision                                     | Risk if Changed                        |
| --------------------------------------------------------------------------- | --------------- | ------------------------------------------------------------ | -------------------------------------- |
| Is contract testing required for API + event payloads before release?       | `Partial`       | Required for critical flows; full endpoint coverage pending. | Breaking integrations.                 |
| Are state-machine transition tests mandatory for order/trip/rider?          | `Yes`           | Yes; invalid transitions must be tested explicitly.          | Undetected workflow regressions.       |
| Do we enforce migration test on CI with production-like data volume sample? | `No`            | TBD.                                                         | Runtime migration failures.            |
| Is load/performance test gate required before production deploy?            | `No`            | TBD threshold and cadence.                                   | Capacity surprises in production.      |
| Are seed fixtures versioned and deterministic for integration tests?        | `Partial`       | Direction agreed; fixture governance not complete.           | Flaky tests and non-reproducible bugs. |
| Is release checklist ownership mapped by module/team?                       | `No`            | TBD.                                                         | Missed release-critical steps.         |

## 19. Implementation Workflow

Before implementation freeze:

1. sort by `Answer provided = No` and resolve each item with owner + due date
2. update final decisions in `docs/architecture/IMPLEMENTATION_DECISIONS.md`
3. propagate approved decisions into `docs/architecture/ERD.md`, `docs/domain/STATE_MACHINES.md`, `docs/reference/ERROR_CATALOG.md`, and `docs/OPENAPI.yaml`
4. add tests for all `Yes` decisions labeled high-risk (auth, money, dispatch, audit, tenant isolation)
