# State Machines

## 1. Purpose

Define canonical lifecycle contracts for mutable domain entities.

Use this file as the source of truth for:

1. allowed state transitions
2. transition guards and actor scope
3. idempotency and concurrency expectations
4. deterministic error behavior on invalid transitions

Related docs:

1. `docs/reference/SEQUENCE_DIAGRAMS.md`
2. `docs/domain/RIDER_SELECTION_AND_CONCURRENCY.md`
3. `docs/reference/ERROR_CATALOG.md`
4. `docs/contracts/RBAC_MATRIX.md`
5. `docs/contracts/EVENT_CONTRACTS.md`
6. `docs/operations/SLOS_AND_CAPACITY.md`
7. `docs/contracts/SERIALIZER_GUIDE.md`

## 2. Global Transition Rules

Apply to all machines in this document:

1. state transitions are explicit allowlist operations; deny by default
2. transition checks run inside the same DB transaction as the write
3. no state mutation after terminal state unless explicitly documented
4. side effects (cache invalidation, events) run only after commit
5. every transition writes audit metadata with actor and correlation context
6. closed/ended entities are immutable for mutating endpoints unless explicit reopen policy exists

## 3. Transition Validation Order (Required)

For mutation endpoints/workers:

1. authentication and role/scope check
2. resource existence check
3. current-state fetch with lock (when race-sensitive)
4. allowed-transition check
5. business guard checks (time windows, ownership, reason codes, etc.)
6. atomic write of state + required companion records
7. post-commit side effects (events/cache)

## 4. Order State Machine

States:

1. `pending`
2. `picked`
3. `onTheWay`
4. `delivered` (terminal)
5. `returned` (terminal)

Allowed transitions:

1. `pending -> picked`
2. `picked -> onTheWay`
3. `onTheWay -> delivered`
4. `onTheWay -> returned`
5. `picked -> returned` (if policy enabled)

Guards:

1. `returned` requires rider reason
2. `delivered` sets `deliveredAt`
3. all changes append `orderLog`
4. transition actor must pass RBAC + object-scope checks

Primary triggers:

1. `PATCH /orders/{id}/status`
2. worker-driven compensating action for return flows (if enabled)

Actor scope:

1. `RIDER`: `pending -> picked -> onTheWay`, may mark `returned` per policy
2. `STORE_USER` / `OPERATOR`: may confirm `returned` metadata where policy allows
3. `ADMIN` / `SUPER_ADMIN`: override only with explicit audit reason

Required side effects:

1. write order transition audit record
2. emit `order.statusChanged` event after commit
3. invalidate order list/detail cache keys

```mermaid
stateDiagram-v2
  [*] --> pending
  pending --> picked
  picked --> onTheWay
  onTheWay --> delivered
  onTheWay --> returned
  picked --> returned
```

## 5. Dispatch Request State Machine

States:

1. `pending`
2. `accepted` (terminal)
3. `expired` (terminal)

Allowed transitions:

1. `pending -> accepted`
2. `pending -> expired`

Guards:

1. accept only within offer TTL window
2. accept is single-winner under lock + transaction
3. offered rider/session must match dispatch request offer context
4. rider eligibility rechecked at accept time (`isAvailable`, `onTrip`, hub scope)

Primary triggers:

1. `POST /dispatch-requests`
2. worker offer timeout/expiry handler
3. `POST /dispatch-requests/{dispatchRequestId}/accept`

Actor scope:

1. `RIDER`: accept own active offer only
2. `WORKER`: mark expired on TTL timeout
3. `ADMIN` / `SUPER_ADMIN`: forced expiry only for incident handling

Required side effects:

1. write dispatch audit trail for offer/expire/accept
2. emit `dispatchRequest.offered`, `dispatchRequest.accepted`, `dispatchRequest.expired`
3. rotate rider queue turn after accepted assignment

```mermaid
stateDiagram-v2
  [*] --> pending
  pending --> accepted
  pending --> expired
```

## 6. Trip State Machine

States:

1. `started`
2. `onTheWay`
3. `ended` (terminal)

Allowed transitions:

1. `started -> onTheWay`
2. `started -> ended`
3. `onTheWay -> ended`

Guards:

1. cannot end while active orders remain (`pending`, `picked`, `onTheWay`)
2. reassign allowed only for active trip orders
3. end transition must release rider to queue/availability policy

Primary triggers:

1. create trip during dispatch request creation/accept
2. `PATCH /trips/{id}/status` or `PATCH /trips/{id}/end`
3. reassignment endpoint for active order handoff

Actor scope:

1. `RIDER`: own trip progress/end
2. `OPERATOR` / `ADMIN`: controlled reassignment/end intervention
3. `SUPER_ADMIN`: emergency override with mandatory reason

Required side effects:

1. atomically update rider availability flags
2. emit `trip.updated` and final `trip.ended`
3. write trip transition and reassignment audit events

```mermaid
stateDiagram-v2
  [*] --> started
  started --> onTheWay
  started --> ended
  onTheWay --> ended
```

### 6.1 Dispatch Request vs Trip Relationship (Dedicated Reference)

Use this subsection to avoid ambiguity between dispatch and execution.

Domain boundary:

1. `dispatchRequest` is the dispatch assignment unit.
2. `trip` is the physical execution unit.
3. one order may be attached to both: `dispatchRequest` for assignment history and `trip` for active delivery execution.

What each entity contains:

| Entity            | Contains                                                                                                                                                   |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Order`           | Business order payload and order status (`created`, `pending`, `picked`, `onTheWay`, `delivered`, `returned`) plus links to dispatchRequest/trip contexts. |
| `DispatchRequest` | Dispatch lifecycle (`pending`, `accepted`, `expired`), offer/accept context, and grouped orders for rider offering.                                        |
| `Trip`            | Execution lifecycle (`started`, `onTheWay`, `ended`), active rider execution context, and route/location timeline.                                         |

Relationship model:

```mermaid
erDiagram
  REQUEST ||--o{ ORDER : groups_for_dispatch
  TRIP ||--o{ ORDER : executes
  TRIP ||--o{ TRIP_LOCATION : has_points
  RIDER ||--o| TRIP : assigned_to
```

End-to-end flow:

1. create orders
2. group selected orders into one `dispatchRequest` (`pending`)
3. dispatch worker offers dispatch request to eligible riders
4. rider accepts (`dispatchRequest -> accepted`) or worker expires (`dispatchRequest -> expired`)
5. on accept, bind selected rider and create/start `trip`
6. attach executable orders to `trip`
7. rider progresses order and trip states
8. close trip only after no active orders remain

Reference sequence:

```mermaid
sequenceDiagram
  participant API
  participant DB
  participant W as Worker
  participant R as Rider

  API->>DB: create Orders
  API->>DB: create DispatchRequest(pending) + link orders
  API->>W: enqueue dispatch request dispatch
  W->>R: offer dispatch request
  R->>API: accept dispatch request
  API->>DB: set DispatchRequest=accepted
  API->>DB: create/start Trip
  API->>DB: attach orders to Trip
  R->>API: update order/trip statuses
  API->>DB: end Trip (guard: no active orders)
```

## 7. Rider Availability State Machine

Conceptual states (derived from fields like `isAvailable`, `onTrip`, shift status):

1. `unavailable`
2. `available`
3. `onTrip`

Allowed transitions:

1. `unavailable -> available`
2. `available -> unavailable`
3. `available -> onTrip`
4. `onTrip -> available`
5. `onTrip -> unavailable`

Guards:

1. manual set-available denied when rider is currently `onTrip`
2. shift end forces `unavailable` and clears queue turn
3. queue updates must remain collision-free for `(hubId, turn)`

Primary triggers:

1. rider set-available endpoint
2. trip assignment start/end
3. shift start/end and overtime scheduling worker

## 8. Rider Shift Lifecycle

Conceptual states:

1. `active`
2. `extended`
3. `ended` (terminal)

Allowed transitions:

1. `active -> extended`
2. `active -> ended`
3. `extended -> ended`

Guards:

1. ended shift cannot be extended again
2. end-shift transition must close open availability interval
3. overtime scheduling updates must cancel stale scheduled jobs atomically

## 9. Auth Session Lifecycle

States (derived from timestamps/flags):

1. `active`
2. `revoked` (terminal)
3. `expiredIdle` (terminal policy state)

Allowed transitions:

1. `active -> revoked`
2. `active -> expiredIdle`

Guards:

1. revoked sessions cannot refresh token
2. revoked sessions cannot establish new authenticated socket sessions
3. self-service revoke endpoints enforce ownership except `SUPER_ADMIN` impersonation path

Primary triggers:

1. login/session create
2. logout/session revoke
3. idle timeout sweeper

## 10. MFA Challenge Lifecycle

States:

1. `issued`
2. `verified` (terminal)
3. `consumedByRecovery` (terminal)
4. `expired` (terminal)

Allowed transitions:

1. `issued -> verified`
2. `issued -> consumedByRecovery`
3. `issued -> expired`

Guards:

1. challenge TTL enforced
2. verify attempt ceiling enforced
3. no token issuance before terminal success state (`verified` or `consumedByRecovery`)

Primary triggers:

1. MFA challenge issue endpoint
2. MFA verify endpoint
3. MFA recovery-code fallback endpoint
4. challenge expiry worker

## 11. Impersonation (`switch-user`) Session Lifecycle

States:

1. `active`
2. `revoked` (terminal)
3. `expired` (terminal)

Allowed transitions:

1. `active -> revoked`
2. `active -> expired`

Guards:

1. only `SUPER_ADMIN` can initiate impersonation
2. `reason` is mandatory for session creation
3. issued session/token must include actor and target context claims
4. action must fail closed if required audit write fails

Primary triggers:

1. `POST /auth/switch-user`
2. `POST /auth/switch-user/revoke`
3. expiry sweeper for impersonation sessions

## 12. Loyalty Redemption Lifecycle

States:

1. `created`
2. `fulfilled` (terminal)
3. `cancelled` (terminal)

Allowed transitions:

1. `created -> fulfilled`
2. `created -> cancelled`

Guards:

1. `created` requires sufficient points at transaction time
2. `fulfilled` requires immutable ledger debit entry
3. `cancelled` compensation (if any) must be explicit ledger entry, never silent balance overwrite

Primary triggers:

1. redeem request endpoint
2. fulfill endpoint/worker callback
3. cancellation/compensation endpoint

```mermaid
stateDiagram-v2
  [*] --> created
  created --> fulfilled
  created --> cancelled
```

## 13. Customer Feedback Lifecycle

States:

1. `open`
2. `inReview`
3. `resolved` (terminal for customer edit)
4. `dismissed` (terminal for customer edit)

Allowed transitions:

1. `open -> inReview`
2. `open -> resolved`
3. `open -> dismissed`
4. `inReview -> resolved`
5. `inReview -> dismissed`

Guards:

1. one feedback per `(orderId, userId)`
2. create/edit allowed only for eligible order and policy window
3. resolve/dismiss requires moderation role + scope

Primary triggers:

1. submit feedback endpoint
2. moderation review endpoint
3. moderation resolve/dismiss endpoint

```mermaid
stateDiagram-v2
  [*] --> open
  open --> inReview
  open --> resolved
  open --> dismissed
  inReview --> resolved
  inReview --> dismissed
```

## 14. Report Export Job Lifecycle

States:

1. `queued`
2. `processing`
3. `ready`
4. `failed`
5. `expired`

Allowed transitions:

1. `queued -> processing`
2. `queued -> failed`
3. `processing -> ready`
4. `processing -> failed`
5. `ready -> expired`
6. `failed -> expired`

Guards:

1. `ready` requires non-null `filePath`
2. `failed` requires non-null `errorCode`
3. terminal states immutable except retention expiry transition

Primary triggers:

1. report export create endpoint (`json`, `csv`, `xlsx`)
2. export worker start/success/failure updates
3. retention cleanup worker

```mermaid
stateDiagram-v2
  [*] --> queued
  queued --> processing
  queued --> failed
  processing --> ready
  processing --> failed
  ready --> expired
  failed --> expired
```

## 15. Cross-Entity Invariants

1. accepted dispatch request must be linked to exactly one trip and assigned rider
2. ended trip must not contain active orders
3. rider in `onTrip` state must not be selected as eligible candidate
4. revoked auth session cannot produce new access tokens
5. loyalty balance must never go negative across any transition sequence

## 16. Idempotency and Retry Rules

1. duplicate accept dispatch request after success returns deterministic conflict or winner context, never second success
2. duplicate terminal calls (`end`, `confirm`, `revoke`) must be deterministic and side-effect safe
3. worker retries must not duplicate terminal transitions
4. external retries must rely on idempotency keys for create/accept/high-risk mutate flows

## 17. Transition Error Mapping

Use deterministic codes:

1. invalid transition: `409 CONFLICT` + `INVALID_STATE_TRANSITION`
2. stale/expired offer: `410 GONE` + `DISPATCH_REQUEST_OFFER_EXPIRED`
3. concurrent accept loser: `409 CONFLICT` + `DISPATCH_REQUEST_ALREADY_ACCEPTED`
4. trip end with active orders: `400/409` + `TRIP_HAS_ACTIVE_ORDERS` (follow endpoint contract)
5. switch-user denied cases: `403/404/400` with `SWITCH_USER_*` codes

Reference list:

1. `docs/reference/ERROR_CATALOG.md`

## 18. Atomic Dependent Updates

For transitions affecting dependent records:

1. execute parent + dependent writes in one transaction
2. process dependencies in deterministic order (parent before child)
3. rollback all writes if any guard or dependent update fails
4. run cache invalidation and event publish only after successful commit

## 19. Minimum Test Coverage for Machines

1. valid transition path for each machine
2. invalid transition rejection per machine
3. guard-failure path per critical guard
4. idempotent duplicate-call behavior on terminal operations
5. race test for dispatch request accept single-winner guarantee

## 20. Operational Time Windows and Defaults

Use these defaults unless a module-level contract overrides them:

1. dispatch request offer TTL: 30s
2. accept lock TTL: 5s (renew while transaction active)
3. impersonation maximum session TTL: 15m
4. MFA challenge TTL: 5m
5. export job retention after `ready`: 24h (configurable)
6. feedback edit window after delivery: 7d

Config source:

1. `docs/operations/ENV_AND_CONFIG.md`

## 21. Event and Audit Mapping by Transition

For each successful transition:

1. publish domain event listed in `docs/contracts/EVENT_CONTRACTS.md`
2. write audit log row from API/worker/system actor
3. include `traceId`, `actorId`, `actorType`, `entityType`, `entityId`, `beforeState`, `afterState`

Fail-closed rules:

1. critical security transitions (`auth`, `mfa`, `switchUser`) fail if audit write fails
2. business transitions may queue audit fallback only if explicitly approved in `docs/domain/AUDIT_LOGGING.md`

## 22. Serializer and API Contract Requirements

To keep contract stability:

1. serializer status fields must expose only machine-defined values
2. endpoints must reject unknown state values before service execution
3. response payloads must include terminal timestamps when applicable (`deliveredAt`, `endedAt`, `expiredAt`)
4. transition errors must use the deterministic codes in `docs/reference/ERROR_CATALOG.md`

## 23. Release Gate Checklist for State Changes

Before adding or changing any state:

1. update this document first
2. update `docs/OPENAPI.yaml` request/response enums
3. update `docs/contracts/EVENT_CONTRACTS.md` event payload/state notes
4. update `docs/contracts/PARITY_MATRIX.md` if behavior changed from baseline
5. add/adjust tests listed in Section 19

## 24. Coverage Matrix

| Machine                      | Primary endpoint(s)                                                                              | Allowed actor(s)                                          | Core error code(s)                                                                                                          |
| ---------------------------- | ------------------------------------------------------------------------------------------------ | --------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Order                        | `PATCH /orders/{orderId}/status`                                                                 | `RIDER`, `STORE_USER`, `OPERATOR`, `ADMIN`, `SUPER_ADMIN` | `INVALID_STATE_TRANSITION`, `RETURN_REASON_REQUIRED`, `FORBIDDEN`                                                           |
| Dispatch request             | `POST /dispatch-requests`, `POST /dispatch-requests/{dispatchRequestId}/accept`                  | `RIDER`, `WORKER`, `ADMIN`, `SUPER_ADMIN`                 | `DISPATCH_REQUEST_OFFER_EXPIRED`, `DISPATCH_REQUEST_ALREADY_ACCEPTED`, `RIDER_NOT_ELIGIBLE`, `DISPATCH_REQUEST_NOT_PENDING` |
| Trip                         | `PATCH /trips/{tripId}/status`, `PATCH /trips/{tripId}/end`                                      | `RIDER`, `OPERATOR`, `ADMIN`, `SUPER_ADMIN`               | `TRIP_HAS_ACTIVE_ORDERS`, `INVALID_STATE_TRANSITION`, `FORBIDDEN`                                                           |
| Rider availability           | `PATCH /riders/me/availability`, assignment side-effects                                         | `RIDER`, `WORKER`, `OPERATOR`, `ADMIN`                    | `RIDER_ON_TRIP`, `SHIFT_ENDED_CANNOT_SET_AVAILABLE`, `FORBIDDEN`                                                            |
| Rider shift                  | `POST /rider-shifts`, `PATCH /rider-shifts/{shiftId}/end`                                        | `RIDER`, `WORKER`, `OPERATOR`, `ADMIN`                    | `SHIFT_NOT_FOUND`, `SHIFT_ALREADY_ENDED`, `FORBIDDEN`                                                                       |
| Auth session                 | `POST /auth/login`, `POST /auth/logout`, `POST /auth/sessions/{sessionId}/revoke`                | authenticated user, `SUPER_ADMIN` (scoped)                | `UNAUTHORIZED`, `AUTH_SESSION_NOT_FOUND`, `AUTH_SESSION_ALREADY_REVOKED`, `AUTH_SESSION_REVOKE_FORBIDDEN`                   |
| MFA challenge                | `POST /auth/mfa/challenge`, `POST /auth/mfa/verify`, `POST /auth/mfa/recovery`                   | authenticated user                                        | `MFA_REQUIRED`, `MFA_CHALLENGE_INVALID`, `MFA_CHALLENGE_EXPIRED`, `MFA_OTP_INVALID`, `MFA_RECOVERY_CODE_INVALID`            |
| Impersonation (`switchUser`) | `POST /auth/switch-user`, `POST /auth/switch-user/revoke`                                        | `SUPER_ADMIN`                                             | `SWITCH_USER_FORBIDDEN`, `SWITCH_USER_TARGET_NOT_FOUND`, `SWITCH_USER_REASON_REQUIRED`                                      |
| User account security        | `POST /auth/login`, admin account-control endpoints                                              | authenticated user, `ADMIN`, `SUPER_ADMIN`                | `INVALID_CREDENTIALS`, `USER_BLOCKED`, `USER_NOT_ACTIVE`, `USER_EMAIL_NOT_VERIFIED`                                         |
| Password reset token         | `POST /forgot-password`, `POST /auth/verify-reset-token`, `POST /reset-password`                 | unauthenticated user                                      | `RESET_TOKEN_NOT_FOUND`, `RESET_TOKEN_EXPIRED`, `RESET_TOKEN_INVALID`                                                       |
| Email verification token     | `POST /auth/email-verification/send`, `POST /auth/email-verification/verify`                     | authenticated user                                        | `USER_EMAIL_NOT_VERIFIED`, `EMAIL_VERIFICATION_TOKEN_EXPIRED`, `EMAIL_VERIFICATION_TOKEN_INVALID`, `EMAIL_ALREADY_VERIFIED` |
| Loyalty redemption           | `POST /loyalty/redeem`, `POST /loyalty/redemptions/{redemptionId}/cancel`                        | customer, `OPERATOR`, `ADMIN`                             | `BUSINESS_RULE_VIOLATION`, `CONFLICT`, `FORBIDDEN`                                                                          |
| Customer feedback            | `POST /feedback`, `PATCH /feedback/{feedbackId}/resolve`, `PATCH /feedback/{feedbackId}/dismiss` | customer, moderator roles                                 | `BUSINESS_RULE_VIOLATION`, `NOT_FOUND`, `FORBIDDEN`                                                                         |
| Report export job            | `POST /reports/exports`, `GET /reports/exports/{exportId}`                                       | `OPERATOR`, `ADMIN`, `SUPER_ADMIN`                        | `VALIDATION_ERROR`, `DEPENDENCY_UNAVAILABLE`, `NOT_FOUND`, `FORBIDDEN`                                                      |

## 25. User Account Security Lifecycle

States:

1. `active`
2. `blocked` (security lock state)
3. `inactive` (administrative disable)

Allowed transitions:

1. `active -> blocked`
2. `blocked -> active`
3. `active -> inactive`
4. `inactive -> active`

Guards:

1. failed-login threshold breach triggers `active -> blocked`
2. successful login resets failed-attempt counter only when account is `active`
3. `blocked` or `inactive` accounts cannot create new auth sessions
4. unblock/reactivate actions require privileged role and mandatory reason

Primary triggers:

1. login endpoint credential validation
2. admin account-control endpoints
3. security automation jobs (optional policy path)

Required side effects:

1. write `auth.loginAttempt` record for every login attempt
2. write audit event on block/unblock/inactivate/reactivate
3. enforce deterministic auth errors (`USER_BLOCKED`, `USER_NOT_ACTIVE`, `INVALID_CREDENTIALS`)

## 26. Password Reset Token Lifecycle

States:

1. `issued`
2. `verified` (optional pre-check state)
3. `consumed` (terminal)
4. `expired` (terminal)
5. `revoked` (terminal)

Allowed transitions:

1. `issued -> verified`
2. `issued -> consumed`
3. `verified -> consumed`
4. `issued -> expired`
5. `verified -> expired`
6. `issued -> revoked`
7. `verified -> revoked`

Guards:

1. token TTL must be enforced for verify and consume.
2. consumed/revoked/expired tokens are immutable terminal states.
3. password reset must be atomic with token consume transition.
4. optional policy: consume/revoke outstanding reset tokens for same user after successful reset.

Primary triggers:

1. `POST /forgot-password`
2. `POST /auth/verify-reset-token`
3. `POST /reset-password`
4. token expiry sweeper

## 27. Email Verification Token Lifecycle

States:

1. `issued`
2. `consumed` (terminal)
3. `expired` (terminal)
4. `revoked` (terminal)

Allowed transitions:

1. `issued -> consumed`
2. `issued -> expired`
3. `issued -> revoked`

Guards:

1. verification is idempotent; already-verified users return deterministic response/code.
2. token must be bound to target user and cannot be replayed after consume.
3. resend cooldown must be enforced to prevent spam loops.
4. user verification flag update and token consume must be in one transaction.

Primary triggers:

1. `POST /auth/email-verification/send`
2. `POST /auth/email-verification/verify`
3. expiry/revocation worker

## 28. Derived Aggregate Cascade Update Pattern

Use this pattern when a parent mutation requires deterministic recalculation of dependent descendants.

Flow:

1. start one DB transaction
2. lock root/parent row
3. fetch dependent descendants
4. order descendants parent-first (topological/depth order)
5. recompute each dependent value from latest parent result
6. persist all recalculated rows
7. commit once all dependent writes succeed

Rules:

1. any recalculation failure must rollback all descendant writes
2. do not publish events/cache invalidation until commit succeeds
3. prohibit mathematically invalid transitions (for example divide-by-zero style cases)
4. emit one summary audit record containing `affectedCount`

## 29. Closed-State Freeze Policy

For entities with explicit closure semantics (`endedAt`, `isEnded`, `closedAt`, terminal status):

1. closure transition sets immutable closure metadata
2. create/update/delete mutations are rejected after closure
3. read/export remains allowed by RBAC unless policy states otherwise
4. reopen flow is optional and must be explicit, auditable, and role-restricted

Recommended errors:

1. `RESOURCE_ALREADY_CLOSED`
2. `INVALID_STATE_TRANSITION` (when closure is represented as terminal state)
