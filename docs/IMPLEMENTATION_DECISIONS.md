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
- Decision: Enforce `pending -> picked -> onTheWay -> delivered|returned`; allow role-restricted transitions only (`rider`, `storeUser`, `operator`, `admin`) per `docs/STATE_MACHINES.md`.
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
- Decision: Keep fail-closed for critical mutations defined in `docs/AUDIT_LOGGING.md`; retain hot audit data for `180` days minimum.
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
- Decision: MFA required for privileged roles (`admin`, `operator`, `hubManager`) and optional for other roles in v1.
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
- Reasoning: Consistent with `docs/CACHING_LAYER.md` and avoids queue/worker dependency for cache correctness in v1.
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
- Decision: Enforce low-cardinality labels only, protect `/metrics` by network and optional scrape token, trace sampling `dev=1.0`, `staging=0.2`, `prod=0.1`, and use baseline alerts from `docs/PERFORMANCE_MONITORING.md`/`docs/SLOS_AND_CAPACITY.md`.
- Reasoning: Ensures observability quality without uncontrolled metric cost or trace volume.
- Date: 2026-02-19

## Decision 015 - Reporting Aggregation and Export Policy

- Status: Decided
- Question: What are the canonical aggregation formulas, max query window, and async export retention/status rules?
- Decision: Use canonical report formulas defined by v1 contract, max query window `366 days`, async job lifecycle `queued -> processing -> ready|failed -> expired`, and retention `72 hours` for report jobs/files.
- Reasoning: Matches current reporting config defaults and keeps export lifecycle deterministic.
- Date: 2026-02-19
