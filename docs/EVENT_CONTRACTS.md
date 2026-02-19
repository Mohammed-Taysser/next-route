# Event Contracts

## 1. Purpose

Define queue job payloads and socket event payloads so API, workers, and clients stay in sync.

## 2. Versioning Rule

- Every event includes `eventVersion`.
- Start at `1`.
- Breaking payload changes require increment.
- `correlationId` must be propagated from API -> queue -> worker -> socket events.

## 3. Common Envelope

```json
{
  "eventName": "request.offered",
  "eventVersion": 1,
  "eventId": "uuid",
  "occurredAt": "2026-02-19T18:00:00.000Z",
  "correlationId": "uuid",
  "data": {}
}
```

## 4. Queue Jobs

### 4.1 `request-dispatch`

Purpose:
- Offer pending request to candidate riders.

Payload:

```json
{
  "requestId": 123,
  "storeId": 14,
  "hubId": 3,
  "offerTtlSeconds": 30,
  "attempt": 1,
  "maxAttempts": 5
}
```

Idempotency:
- `jobId = request:{requestId}:dispatch`

### 4.2 `request-expire`

Purpose:
- Mark request as expired after retries.

Payload:

```json
{
  "requestId": 123,
  "reason": "maxAttemptsReached"
}
```

### 4.3 `shift-end`

Purpose:
- Mark rider unavailable when shift ends.

Payload:

```json
{
  "riderId": 19,
  "riderShiftId": 551
}
```

Idempotency:
- `jobId = shift-end:{riderShiftId}`

### 4.4 `audit-log-write` (optional retry queue)

Purpose:
- Persist non-critical audit records that failed inline write path.

Payload:

```json
{
  "auditId": "uuid",
  "source": "worker",
  "action": "request.offerTimeout",
  "entityType": "request",
  "entityId": "123",
  "result": "failure",
  "correlationId": "uuid",
  "metadata": {}
}
```

Idempotency:
- `jobId = audit:{auditId}`

### 4.5 `cache-invalidate` (future optional, disabled in current phase)

Purpose:
- Centralize cross-instance cache invalidation after committed writes.
- Current phase note: cache invalidation is handled directly in API mutation flow; this queue event is not active.

Payload:

```json
{
  "namespace": "analytics",
  "keys": [
    "trust:cache:v1:analytics:hub:3",
    "trust:cache:v1:analytics:store:14"
  ],
  "reason": "order.statusChanged",
  "correlationId": "uuid"
}
```

Idempotency:
- `jobId = cache-invalidate:{correlationId}:{namespace}`

### 4.6 `loyalty-points-expire` (optional)

Purpose:
- Expire old loyalty points based on policy window.

Payload:

```json
{
  "runDate": "2026-02-19",
  "batchSize": 500,
  "dryRun": false
}
```

Idempotency:
- `jobId = loyalty-expire:{runDate}`

### 4.7 `feedback-escalate` (optional)

Purpose:
- Escalate low-rating customer feedback for operational review.

Payload:

```json
{
  "feedbackId": 901,
  "orderId": 3001,
  "userId": 19,
  "rating": 1,
  "category": "deliveryDelay",
  "hubId": 3
}
```

Idempotency:
- `jobId = feedback-escalate:{feedbackId}`

### 4.8 `performance-snapshot` (optional)

Purpose:
- Generate periodic performance summary snapshot for dashboards/alerts.

Payload:

```json
{
  "windowMinutes": 15,
  "generatedAt": "2026-02-19T18:00:00.000Z",
  "includeNamespaces": ["api", "queue", "cache", "db", "socket"]
}
```

Idempotency:
- `jobId = performance-snapshot:{generatedAt}`

### 4.9 `report-export` (optional)

Purpose:
- Generate export artifact for a queued report export job.

Payload:

```json
{
  "reportJobId": "uuid",
  "reportType": "riders",
  "format": "xlsx",
  "requestedByUserId": 5,
  "filters": {
    "fromDate": "2026-02-01",
    "toDate": "2026-02-19",
    "hubId": 3
  }
}
```

Idempotency:
- `jobId = report-export:{reportJobId}`

## 5. Socket Channels

- `rider:{riderId}`
- `operator:hub:{hubId}`
- `trip:{tripId}`
- `ordersUpdates`
- `user:{userId}`

## 6. Socket Events

### 6.1 `request.offered`

Channel:
- `rider:{riderId}`

Payload:

```json
{
  "requestId": 123,
  "tripId": 77,
  "storeId": 14,
  "ordersCount": 3,
  "expiresInSeconds": 30
}
```

### 6.2 `request.accepted`

Channels:
- `rider:{riderId}`
- `operator:hub:{hubId}`

Payload:

```json
{
  "requestId": 123,
  "tripId": 77,
  "riderId": 19,
  "acceptedAt": "2026-02-19T18:00:00.000Z"
}
```

### 6.3 `request.expired`

Channels:
- `operator:hub:{hubId}`

Payload:

```json
{
  "requestId": 123,
  "expiredAt": "2026-02-19T18:01:00.000Z",
  "reason": "maxAttemptsReached"
}
```

### 6.4 `trip.updated`

Channels:
- `trip:{tripId}`
- `operator:hub:{hubId}`

Payload:

```json
{
  "tripId": 77,
  "status": "onTheWay",
  "activeOrdersCount": 2
}
```

### 6.5 `trip.location.updated`

Channel:
- `trip:{tripId}`

Payload:

```json
{
  "tripId": 77,
  "orderId": 3001,
  "latitude": 30.0444,
  "longitude": 31.2357,
  "timestamp": "2026-02-19T18:00:00.000Z"
}
```

### 6.6 `orders.statistics.updated`

Channel:
- `ordersUpdates`

Payload:

```json
{
  "allOrders": {
    "totalOrders": 1400,
    "deliveredOrders": 1200,
    "ridersOrders": 90,
    "pendingOrders": 110
  },
  "hubs": []
}
```

### 6.7 `audit.log.created` (internal stream, optional)

Channels:
- `operator:hub:{hubId}` or internal admin stream

Payload:

```json
{
  "auditId": "uuid",
  "source": "api",
  "action": "order.statusChanged",
  "entityType": "order",
  "entityId": "3001",
  "result": "success",
  "occurredAt": "2026-02-19T18:00:00.000Z",
  "correlationId": "uuid"
}
```

### 6.8 `cache.invalidated` (internal stream, optional)

Channels:
- internal admin stream

Payload:

```json
{
  "namespace": "analytics",
  "keysCount": 2,
  "reason": "order.statusChanged",
  "occurredAt": "2026-02-19T18:00:00.000Z",
  "correlationId": "uuid"
}
```

### 6.9 `loyalty.balance.updated` (internal or user stream)

Channels:
- `user:{userId}` or internal admin stream

Payload:

```json
{
  "userId": 19,
  "loyaltyAccountId": "uuid",
  "pointsDelta": -120,
  "pointsBalance": 880,
  "entryType": "redeem",
  "occurredAt": "2026-02-19T18:00:00.000Z",
  "correlationId": "uuid"
}
```

### 6.10 `feedback.created` (operator stream)

Channels:
- `operator:hub:{hubId}` or internal admin stream

Payload:

```json
{
  "feedbackId": 901,
  "orderId": 3001,
  "userId": 19,
  "rating": 2,
  "category": "deliveryDelay",
  "status": "open",
  "occurredAt": "2026-02-19T18:00:00.000Z",
  "correlationId": "uuid"
}
```

### 6.11 `feedback.resolved` (operator + user stream)

Channels:
- `operator:hub:{hubId}`
- `user:{userId}`

Payload:

```json
{
  "feedbackId": 901,
  "orderId": 3001,
  "userId": 19,
  "status": "resolved",
  "resolutionAction": "resolved",
  "resolvedByUserId": 5,
  "occurredAt": "2026-02-19T18:10:00.000Z",
  "correlationId": "uuid"
}
```

### 6.12 `performance.alert.triggered` (internal stream)

Channels:
- internal admin stream

Payload:

```json
{
  "ruleName": "api.p95.latency.high",
  "severity": "warning",
  "windowMinutes": 10,
  "currentValue": 840,
  "thresholdValue": 600,
  "service": "api",
  "occurredAt": "2026-02-19T18:10:00.000Z",
  "correlationId": "uuid"
}
```

### 6.13 `report.export.ready` (internal stream)

Channels:
- internal admin stream

Payload:

```json
{
  "reportJobId": "uuid",
  "reportType": "riders",
  "format": "xlsx",
  "status": "ready",
  "filePath": "exports/riders_report_2026-02-19.xlsx",
  "occurredAt": "2026-02-19T18:20:00.000Z",
  "correlationId": "uuid"
}
```

### 6.14 `report.export.failed` (internal stream)

Channels:
- internal admin stream

Payload:

```json
{
  "reportJobId": "uuid",
  "reportType": "stores",
  "format": "csv",
  "status": "failed",
  "errorCode": "REPORT_QUERY_TIMEOUT",
  "occurredAt": "2026-02-19T18:20:00.000Z",
  "correlationId": "uuid"
}
```

## 7. Delivery Guarantees

- Queue jobs: at-least-once, handlers must be idempotent.
- Socket events: best-effort delivery, server does not guarantee replay by default.

## 8. Contract Validation

1. Validate event payload with Zod before publish.
2. Reject invalid event publish attempts.
3. Track schema mismatch errors in logs/metrics.
