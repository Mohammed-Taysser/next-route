# Sequence Diagrams

State machine reference:

1. `docs/domain/STATE_MACHINES.md`
2. Sequence diagrams show runtime flow order; final transition legality is governed by state machine guards.

## 1. Dispatch Request and Accept

```mermaid
sequenceDiagram
  participant API as API
  participant DB as PostgreSQL
  participant Q as BullMQ
  participant W as Dispatch Worker
  participant RS as Rider Socket
  participant OS as Operator Socket

  API->>DB: create dispatchRequest(status=pending) + trip
  API->>Q: enqueue dispatch-request-dispatch job
  Q->>W: process dispatch-request-dispatch
  W->>DB: fetch eligible riders ordered by turn
  W->>RS: emit dispatchRequest.offered
  RS-->>API: accept dispatch request
  API->>DB: transaction + lock dispatchRequest row
  API->>DB: verify pending + TTL + rider eligibility
  API->>DB: set accepted + bind rider to trip/orders
  API->>OS: emit dispatchRequest.accepted
  API->>RS: emit trip.updated
```

## 2. Accept Race Condition

```mermaid
sequenceDiagram
  participant R1 as Rider 1
  participant R2 as Rider 2
  participant API as API
  participant REDIS as Redis Lock
  participant DB as PostgreSQL

  R1->>API: POST /dispatch-requests/{dispatchRequestId}/accept
  R2->>API: POST /dispatch-requests/{dispatchRequestId}/accept
  API->>REDIS: acquire lock lock:dispatchRequest:{dispatchRequestId}:accept
  REDIS-->>API: lock granted (R1 path)
  API->>DB: lock dispatchRequest row FOR UPDATE
  API->>DB: set status=accepted
  API-->>R1: 204
  API->>REDIS: release lock
  API->>REDIS: acquire lock (R2 path)
  API->>DB: dispatchRequest already accepted
  API-->>R2: 409 DISPATCH_REQUEST_ALREADY_ACCEPTED
```

## 3. Trip End Flow

```mermaid
sequenceDiagram
  participant Rider as Rider
  participant API as API
  participant DB as PostgreSQL
  participant Q as Queue

  Rider->>API: PATCH /trips/{id}/end
  API->>DB: check active orders
  alt has active orders
    API-->>Rider: 400 TRIP_HAS_ACTIVE_ORDERS
  else no active orders
    API->>DB: set trip endedAt + status=ended
    API->>DB: update rider onTrip=false and queue position
    API->>Q: optional enqueue analytics refresh
    API-->>Rider: 204
  end
```

## 4. Order Return Confirmation

```mermaid
sequenceDiagram
  participant StoreUser as Store User
  participant API as API
  participant DB as PostgreSQL

  StoreUser->>API: PATCH /orders/{id}/confirm-order-return
  API->>DB: fetch latest returned order log
  alt no returned log
    API-->>StoreUser: 404 ORDER_NOT_RETURNED
  else already confirmed
    API-->>StoreUser: 400 ORDER_ALREADY_RETURN_CONFIRMED
  else valid
    API->>DB: insert confirmation orderLog
    API->>DB: set isOrderReturnConfirmed=true
    API-->>StoreUser: 200
  end
```

## 5. Invoice Create Flow

```mermaid
sequenceDiagram
  participant U as User
  participant API as API
  participant DB as PostgreSQL

  U->>API: POST /invoices
  API->>DB: check unique(store, month, year)
  alt already exists
    API-->>U: 400 INVOICE_ALREADY_EXISTS_FOR_PERIOD
  else unique
    API->>DB: validate orders delivered and not invoiced
    API->>DB: create invoice + details + order links
    API-->>U: 201
  end
```

## 6. Cache-Aside Read with Post-Commit Invalidation

```mermaid
sequenceDiagram
  participant Client as Client
  participant API as API
  participant C as Redis Cache
  participant DB as PostgreSQL

  Client->>API: GET /hubs/{id}/analytics
  API->>C: GET next-route:cache:v1:analytics:hub:{id}
  alt cache hit
    C-->>API: cached payload
    API-->>Client: 200
  else cache miss
    API->>DB: compute analytics
    DB-->>API: analytics payload
    API->>C: SETEX key ttl payload
    API-->>Client: 200
  end

  Client->>API: PATCH /orders/{id}/change-status
  API->>DB: commit status mutation
  API->>C: DEL affected keys (post-commit)
```

## 7. Loyalty Redeem Flow

```mermaid
sequenceDiagram
  participant U as User
  participant API as API
  participant DB as PostgreSQL
  participant AUD as Audit

  U->>API: POST /loyalty/rewards/{rewardId}/redeem
  API->>DB: transaction + lock loyalty account row
  API->>DB: validate reward active + points sufficient
  alt insufficient points
    API-->>U: 409 LOYALTY_POINTS_INSUFFICIENT
  else valid
    API->>DB: insert loyaltyRedemption + loyaltyLedger
    API->>DB: update loyaltyAccount balance
    API->>AUD: loyalty.pointsRedeemed
    API-->>U: 200
  end
```

## 8. Customer Feedback Submit and Resolve

```mermaid
sequenceDiagram
  participant U as User
  participant API as API
  participant DB as PostgreSQL
  participant Q as Queue
  participant AUD as Audit
  participant OP as Operator

  U->>API: POST /orders/{orderId}/feedback
  API->>DB: verify order delivered + unique(orderId,userId)
  alt invalid eligibility
    API-->>U: 409 FEEDBACK_ORDER_NOT_ELIGIBLE
  else valid
    API->>DB: insert customerFeedback(status=open)
    API->>AUD: feedback.created
    alt low rating
      API->>Q: enqueue feedback-escalate
    end
    API-->>U: 201
  end

  OP->>API: POST /feedback/{feedbackId}/resolve
  API->>DB: update status + insert customerFeedbackResolution
  API->>AUD: feedback.resolved
  API-->>OP: 200
```

## 9. Performance Monitoring Data Flow

```mermaid
sequenceDiagram
  participant API as API
  participant MW as Metrics Middleware
  participant REG as Metrics Registry
  participant PM as Prometheus
  participant MON as Monitoring API

  API->>MW: incoming request
  MW->>REG: increment request counters + start timer
  API-->>MW: response (status, duration)
  MW->>REG: observe duration histogram
  PM->>API: GET /metrics
  API-->>PM: prometheus metrics text
  MON->>API: GET /monitoring/performance/summary
  API-->>MON: aggregated latency/error/queue/cache summary
```

## 10. Async Report Export Flow

```mermaid
sequenceDiagram
  participant U as Admin/Operator
  participant API as API
  participant DB as PostgreSQL
  participant Q as Queue
  participant W as Report Worker
  participant FS as File Storage

  U->>API: POST /reports/jobs
  API->>DB: validate filters + insert reportExportJob(status=queued)
  API->>Q: enqueue report-export
  API-->>U: 202 job accepted

  Q->>W: process report-export
  W->>DB: set status=processing
  W->>DB: aggregate report dataset
  alt success
    W->>FS: write export file
    W->>DB: set status=ready + filePath + expiresAt
  else failure
    W->>DB: set status=failed + errorCode
  end

  U->>API: GET /reports/jobs/{reportJobId}
  API-->>U: current job status and metadata
```
