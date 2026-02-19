# State Machines

## 1. Order State Machine

States:
- `pending`
- `picked`
- `onTheWay`
- `delivered`
- `returned`

Allowed transitions:
- `pending -> picked`
- `picked -> onTheWay`
- `onTheWay -> delivered`
- `onTheWay -> returned`
- `picked -> returned` (optional if policy allows)

Guard rules:
1. `returned` requires rider reason.
2. `delivered` sets `deliveredAt`.
3. Every transition appends an `orderLog` row.

```mermaid
stateDiagram-v2
  [*] --> pending
  pending --> picked
  picked --> onTheWay
  onTheWay --> delivered
  onTheWay --> returned
  picked --> returned
```

## 2. Request State Machine

States:
- `pending`
- `accepted`
- `expired`

Allowed transitions:
- `pending -> accepted`
- `pending -> expired`

Guard rules:
1. Accept only within offer TTL.
2. Accept only once (lock + transaction).
3. Expired requests reject future accepts.

```mermaid
stateDiagram-v2
  [*] --> pending
  pending --> accepted
  pending --> expired
```

## 3. Trip State Machine

States:
- `started`
- `onTheWay`
- `ended`

Allowed transitions:
- `started -> onTheWay`
- `started -> ended`
- `onTheWay -> ended`

Guard rules:
1. Trip cannot end if active orders remain (`pending/picked/onTheWay`).
2. Trip end returns rider to queue flow.
3. Reassign allowed only for active trip orders.

```mermaid
stateDiagram-v2
  [*] --> started
  started --> onTheWay
  started --> ended
  onTheWay --> ended
```

## 4. Rider Availability State Machine

States:
- `available`
- `unavailable`
- `onTrip`

Allowed transitions:
- `unavailable -> available`
- `available -> unavailable`
- `available -> onTrip`
- `onTrip -> available` (after trip end)
- `onTrip -> unavailable` (shift end/manual override policy)

Guard rules:
1. `onTrip` rider cannot manually become available for new request.
2. Shift end moves rider to unavailable and clears queue turn.
3. Availability updates must maintain queue consistency.

## 5. Loyalty Redemption State Machine

States:
- `created`
- `fulfilled`
- `cancelled`

Allowed transitions:
- `created -> fulfilled`
- `created -> cancelled`

Guard rules:
1. `created` requires sufficient points at transaction time.
2. `fulfilled` must have matching ledger debit entry.
3. `cancelled` may restore points only via explicit compensating ledger entry.

```mermaid
stateDiagram-v2
  [*] --> created
  created --> fulfilled
  created --> cancelled
```

## 6. Customer Feedback State Machine

States:
- `open`
- `inReview`
- `resolved`
- `dismissed`

Allowed transitions:
- `open -> inReview`
- `open -> resolved`
- `open -> dismissed`
- `inReview -> resolved`
- `inReview -> dismissed`

Guard rules:
1. one feedback per `(orderId, userId)`.
2. create/edit allowed only for eligible order and policy window.
3. `resolved` and `dismissed` are terminal for customer edit flow.

```mermaid
stateDiagram-v2
  [*] --> open
  open --> inReview
  open --> resolved
  open --> dismissed
  inReview --> resolved
  inReview --> dismissed
```

## 7. Report Export Job State Machine

States:
- `queued`
- `processing`
- `ready`
- `failed`
- `expired`

Allowed transitions:
- `queued -> processing`
- `queued -> failed`
- `processing -> ready`
- `processing -> failed`
- `ready -> expired`
- `failed -> expired`

Guard rules:
1. `ready` requires non-null export file reference.
2. `failed` requires non-null `errorCode`.
3. terminal states (`ready`, `failed`) are immutable except retention expiry.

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

## 8. Transition Error Mapping

Use consistent API errors:
- invalid transition: `409 CONFLICT` with `INVALID_STATE_TRANSITION`
- stale accept/expired offer: `410 GONE` with `REQUEST_OFFER_EXPIRED`
- concurrent acceptance: `409 CONFLICT` with `REQUEST_ALREADY_ACCEPTED`
