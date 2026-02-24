# Implementation Decisions Log

Use this file to lock contract/business decisions before coding.

## Decision 001 - Shift Extension Endpoint

- Status: Decided
- Question: Use `/riders/{id}/extend-shift` or `/riders-shifts/{id}/extend`?
- Decision: Use `PATCH /api/v1/riders/{id}/extend-shift/` for parity with current snapshot contract.
- Reasoning: Preserves existing client contract and avoids breaking route migration during Node cutover.
- Date: 2026-02-19

## Decision 002 - Device Registration Replacement

- Status: Decided
- Question: Replace token/device endpoint with socket presence only?
- Decision: Replace push-token registration dependency with authenticated socket presence + `authSession` tracking; keep `PUT /riders/{id}/clear-device-id/` only as compatibility path in v1.
- Reasoning: Aligns with realtime architecture and removes Firebase dependency while keeping controlled backward compatibility.
- Date: 2026-02-19

## Decision 003 - Pricing Payload Fields

- Status: Decided
- Question: Keep `commissionFees` in API contract or remove from pricing payload?
- Decision: Keep `commissionFees` in v1 pricing payloads as optional field (`null` allowed when not configured).
- Reasoning: Prevents consumer breakage and supports phased cleanup in a later version.
- Date: 2026-02-19

## Decision 004 - Order Status Transition Rules

- Status: Decided
- Question: Exact allowed transitions and actor restrictions by role.
- Decision: Enforce `pending -> picked -> onTheWay -> delivered|returned`; allow role-restricted transitions only (`rider`, `storeUser`, `operator`, `admin`, `superAdmin`) per `docs/domain/STATE_MACHINES.md`.
- Reasoning: Locks deterministic state machine behavior and prevents ambiguous or unsafe transitions.
- Date: 2026-02-19

## Decision 005 - Request Offer TTL and Retry

- Status: Decided
- Question: Keep 30s TTL and sequence behavior as-is or change?
- Decision: Keep offer TTL at `30s` and max retry cycles at `5` in v1.
- Reasoning: Matches documented defaults and current business expectation for dispatch responsiveness/fairness.
- Date: 2026-02-19

## Decision 006 - Audit Strictness and Retention

- Status: Decided
- Question: Which actions are fail-closed on audit write failure, and what retention period is mandatory?
- Decision: Keep fail-closed for critical mutations defined in `docs/domain/AUDIT_LOGGING.md`; retain hot audit data for `180` days minimum.
- Reasoning: Balances compliance/forensics needs with operational practicality and existing config defaults.
- Date: 2026-02-19

## Decision 007 - Contract Naming Style

- Status: Decided
- Question: Enforce camelCase for all request/response/event payload fields and query params?
- Decision: Enforce `camelCase` for API/event payloads, DB table/column naming, and function naming; keep standard exceptions for env vars and Prometheus metrics.
- Reasoning: Removes naming ambiguity and aligns all docs with one strict convention.
- Date: 2026-02-19

## Decision 008 - Social Login Account Linking

- Status: Decided
- Question: On social login, should verified email auto-link to existing user or require explicit linking flow?
- Decision: Require explicit linking flow for existing accounts; do not auto-link by email in v1.
- Reasoning: Safer default against account takeover risk and provider email trust edge cases.
- Date: 2026-02-19

## Decision 009 - MFA Enforcement Policy

- Status: Decided
- Question: Is MFA optional per user, required for privileged roles, or mandatory for all users?
- Decision: MFA required for privileged roles (`superAdmin`, `admin`, `operator`, `hubManager`) and optional for other roles in v1.
- Reasoning: Reduces risk on high-impact accounts without forcing immediate UX friction on all users.
- Date: 2026-02-19

## Decision 010 - Logged Device Session Policy

- Status: Decided
- Question: What is the max active sessions limit, and does `revoke-others` keep current session by default?
- Decision: Max active sessions per user = `10`; `revoke-others` always keeps current session.
- Reasoning: Matches documented defaults and expected user safety behavior.
- Date: 2026-02-19

## Decision 011 - Cache TTL and Invalidation Policy

- Status: Decided
- Question: What TTL per namespace is mandatory, and which mutations trigger invalidation events?
- Decision: Use TTLs `analytics=30s`, `lookup=5m`, `reports=2m`, `negative=15s`; invalidate directly in API post-commit mutation handlers (API-only cache phase).
- Reasoning: Consistent with `docs/domain/CACHING_LAYER.md` and avoids queue/worker dependency for cache correctness in v1.
- Date: 2026-02-19

## Decision 012 - Loyalty Accrual and Redemption Policy

- Status: Decided
- Question: What earn-rate, rounding strategy, expiry window, and redemption guardrails are mandatory?
- Decision: Earn rate `1 point` per currency unit, rounding `floor`, expiry `365 days`, idempotency required for mutate flows, and no negative balance allowed.
- Reasoning: Aligns with loyalty config defaults and keeps accounting deterministic.
- Date: 2026-02-19

## Decision 013 - Customer Feedback Moderation Policy

- Status: Decided
- Question: What order statuses are feedback-eligible, what edit window is allowed, and when should low ratings auto-escalate?
- Decision: Feedback eligible for delivered/completed orders only; edit window `1440 minutes`; auto-escalate ratings `<= 2`.
- Reasoning: Keeps moderation workload focused while preserving strong signal for poor service experiences.
- Date: 2026-02-19

## Decision 014 - Performance Monitoring Policy

- Status: Decided
- Question: What metric label policy, scrape protection, trace sampling ratio, and alert thresholds are mandatory per environment?
- Decision: Enforce low-cardinality labels only, protect `/metrics` by network and optional scrape token, trace sampling `dev=1.0`, `staging=0.2`, `prod=0.1`, and use baseline alerts from `docs/operations/PERFORMANCE_MONITORING.md`/`docs/operations/SLOS_AND_CAPACITY.md`.
- Reasoning: Ensures observability quality without uncontrolled metric cost or trace volume.
- Date: 2026-02-19

## Decision 015 - Reporting Aggregation and Export Policy

- Status: Decided
- Question: What are the canonical aggregation formulas, max query window, and async export retention/status rules?
- Decision: Use canonical report formulas defined by v1 contract, max query window `366 days`, async job lifecycle `queued -> processing -> ready|failed -> expired`, and retention `72 hours` for report jobs/files.
- Reasoning: Matches current reporting config defaults and keeps export lifecycle deterministic.
- Date: 2026-02-19

## Decision 016 - Super Admin Impersonation (`switch-user`)

- Status: Decided
- Question: Should privileged impersonation be supported, and which role can execute it?
- Decision: Add `POST /api/v1/auth/switch-user/` as `SUPER_ADMIN`-only endpoint. It issues impersonation-scoped tokens, requires an explicit reason, and writes mandatory audit metadata (`actorUserId`, `impersonatedUserId`, `reason`).
- Reasoning: Enables controlled platform-wide support operations while preserving traceability and post-incident accountability.
- Date: 2026-02-20

## Decision 017 - API Platform Baseline Patterns

- Status: Decided
- Question: Which reusable API platform patterns are mandatory in v1 implementation?
- Decision: Adopt the following baseline patterns:
  1. fail-fast typed env/config validation before server start
  2. dedicated auth route rate limiter stricter than global API limiter
  3. centralized Zod middleware validating `body` + `query` + `params` with stable field-level error details
  4. deterministic local upload pipeline (MIME/size validation, resize profiles, date/entity path strategy)
  5. shared pagination serializer contract for list endpoints
  6. nested resource route conventions for parent-owned resources
  7. geospatial nearby/distance read patterns for location-aware features
  8. composite unique constraints for duplicate prevention on business-critical pairs
  9. deterministic derived aggregate maintenance with reconciliation safety
- Reasoning: Standardizes platform behavior across modules, lowers implementation drift, and improves correctness/performance under concurrency.
- Date: 2026-02-20

## Decision 018 - Auth Recovery and Email Verification Lifecycle

- Status: Decided
- Question: How should password reset and email verification token flows behave across issue/verify/consume/retry scenarios?
- Decision: Add explicit lifecycle contracts for reset and verification tokens with deterministic TTL, terminal state immutability, resend cooldown policy, and idempotent verify responses for already-verified users.
- Reasoning: Prevents account-recovery edge-case drift and keeps auth security behavior testable and deterministic.
- Date: 2026-02-20

## Decision 019 - Authorization Pipeline Order

- Status: Decided
- Question: In what fixed order should auth checks run for protected routes?
- Decision: Enforce strict order: authn -> account security -> role allowlist -> permission key -> object scope -> business guard -> mutation/read -> audit write.
- Reasoning: Eliminates policy ambiguity and prevents business logic from executing before access checks complete.
- Date: 2026-02-20

## Decision 020 - Query Parser Strictness

- Status: Decided
- Question: Should query parsing allow unknown keys/flexible formats or enforce strict normalized contract?
- Decision: Use shared strict parser with list normalization, sort allowlist, bounded complexity, and deterministic error codes for unsupported keys/sorts.
- Reasoning: Improves API safety, reduces injection/DoS risk surface, and keeps pagination/filter behavior stable.
- Date: 2026-02-20

## Decision 021 - Health Endpoint Contract

- Status: Decided
- Question: Should health checks be single endpoint or split liveness/readiness with dependency awareness?
- Decision: Keep split endpoints: `/health` for process liveness and `/ready` for dependency readiness (`database`, `redis`, `queue`) with `503` on not-ready.
- Reasoning: Supports safer orchestration behavior and clearer incident triage.
- Date: 2026-02-20
