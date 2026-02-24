# Entity Relationship Diagram (ERD)

## 1. Diagram

```mermaid
erDiagram
  USER ||--o| RiderProfile : has
  USER ||--o| StoreUserProfile : has
  USER ||--o| HubManagerProfile : has
  USER ||--o| BrandUserProfile : has
  USER ||--o{ OrderLog : created
  USER ||--o{ REQUEST : acceptedBy
  USER ||--o{ TRIP : rides
  USER ||--o{ AuthSession : has
  USER ||--o{ UserLoginAttempt : logs
  USER ||--o| LoyaltyAccount : has
  USER ||--o{ CustomerFeedback : submits
  USER ||--o{ CustomerFeedbackResolution : resolves
  USER ||--o{ ReportExportJob : requests
  USER ||--o{ AuditLog : actor
  USER ||--o{ ErrorLog : actor

  CITY ||--o{ AREA : contains
  CITY ||--o{ ZONE : contains
  AREA ||--o{ ZONE : contains

  HUB ||--o{ RiderProfile : assigned
  ZONE ||--o| HUB : homeZone
  HUB ||--o{ HubServedZone : serves
  ZONE ||--o{ HubServedZone : servedBy

  BRAND ||--o{ STORE : owns
  HUB ||--o{ STORE : groups
  STORE ||--o{ StoreBrandManager : managedBy
  USER ||--o{ StoreBrandManager : manages

  STORE ||--o| PriceList : has
  PriceList ||--o{ PriceListZoneFee : contains
  ZONE ||--o{ PriceListZoneFee : priced

  HUB ||--o| HubTemplate : has
  HubTemplate ||--o{ ZoneFeeTemplateDetail : contains
  ZONE ||--o{ ZoneFeeTemplateDetail : templated

  STORE ||--o{ ORDER : receives
  ZONE ||--o{ ORDER : inZone
  USER ||--o{ ORDER : assignedRider
  ORDER ||--o{ OrderLog : has
  RiderReason ||--o{ OrderLog : riderReason
  StoreReason ||--o{ OrderLog : storeReason

  STORE ||--o{ REQUEST : creates
  REQUEST ||--o{ RequestLog : logs
  USER ||--o{ RequestLog : rider
  REQUEST ||--|| TRIP : spawns
  TRIP ||--o{ TripOrder : includes
  ORDER ||--o{ TripOrder : linked
  TRIP ||--o{ TripLocation : tracks
  ORDER ||--o{ TripLocation : optionalRef

  USER ||--o{ RiderShift : has
  USER ||--o{ RiderAvailabilityLog : has

  STORE ||--o{ INVOICE : billed
  INVOICE ||--|| InvoiceDetails : has
  InvoiceDetails ||--o{ InvoiceOrder : contains
  ORDER ||--o{ InvoiceOrder : invoiced
  ORDER ||--o{ CustomerFeedback : ratedByCustomer
  LoyaltyAccount ||--o{ LoyaltyLedger : logs
  LoyaltyAccount ||--o{ LoyaltyRedemption : redeems
  LoyaltyReward ||--o{ LoyaltyRedemption : offered
  CustomerFeedback ||--o{ CustomerFeedbackResolution : has
  AuthSession {
    uuid id PK
    bigint userId FK
    text refreshJtiHash
    text deviceFingerprintHash
    text ipAddress
    text userAgent
    timestamptz loginAt
    timestamptz lastSeenAt
    timestamptz revokedAt
  }
  LoyaltyAccount {
    uuid id PK
    bigint userId FK
    integer pointsBalance
    integer lifetimeEarned
    integer lifetimeRedeemed
    text tier
  }
  LoyaltyLedger {
    uuid id PK
    uuid loyaltyAccountId FK
    text entryType
    integer pointsDelta
    integer pointsBefore
    integer pointsAfter
    text sourceType
    text sourceId
    timestamptz createdAt
  }
  LoyaltyReward {
    bigint id PK
    text code
    text name
    integer pointsCost
    boolean isActive
    timestamptz startsAt
    timestamptz endsAt
  }
  LoyaltyRedemption {
    uuid id PK
    uuid loyaltyAccountId FK
    bigint loyaltyRewardId FK
    integer pointsSpent
    text status
    timestamptz createdAt
  }
  CustomerFeedback {
    bigint id PK
    bigint orderId FK
    bigint userId FK
    integer rating
    text comment
    text category
    text status
    boolean isEdited
    timestamptz editedAt
    timestamptz resolvedAt
    timestamptz createdAt
    timestamptz updatedAt
  }
  CustomerFeedbackResolution {
    bigint id PK
    bigint feedbackId FK
    bigint resolverUserId FK
    text resolutionAction
    text resolutionNote
    timestamptz createdAt
  }
  ReportExportJob {
    uuid id PK
    text reportType
    text format
    text status
    jsonb filters
    bigint requestedByUserId FK
    text filePath
    text errorCode
    timestamptz expiresAt
    timestamptz createdAt
    timestamptz updatedAt
  }
  AuditLog {
    uuid id PK
    timestamptz occurredAt
    text source
    text action
    text entityType
    text entityId
    text result
    bigint actorUserId FK
    text actorService
    uuid correlationId
  }
  ErrorLog {
    uuid id PK
    timestamptz occurredAt
    text entityType
    text entityId
    text errorCode
    bigint actorUserId FK
    uuid correlationId
  }
  JobLog {
    uuid id PK
    text jobId
    text jobName
    text status
    jsonb inputData
    jsonb resultData
    text errorMessage
    integer attempt
    timestamptz occurredAt
  }
  UserLoginAttempt {
    uuid id PK
    bigint userId FK
    text ipAddress
    text userAgent
    boolean success
    timestamptz occurredAt
  }
```

## 2. Core Tables and Notes

### 2.1 Identity

- `user`
  - role enum: `SUPER_ADMIN`, `ADMIN`, `OPERATOR`, `HUB_MANAGER`, `RIDER`, `STORE_USER`, `BRAND_USER`
  - base account and auth subject
- `authSession`
  - one-to-many per user to track logged devices and refresh-token session lifecycle
  - supports list/revoke/revoke-others behavior
- `userLoginAttempt`
  - append-only login-attempt journal (`success|failure`) with ip/user-agent context
  - supports lockout policy and auth incident forensics
- `riderProfile`, `storeUserProfile`, `hubManagerProfile`, `brandUserProfile`
  - one-to-one role extensions

### 2.2 Geography and Organization

- `city`, `area`, `zone`
- `hub`
  - point location, radius
  - one home zone
- `hubServedZone`
  - many-to-many hub-zone coverage
- `brand`, `store`

### 2.3 Pricing

- `priceList`
  - one-to-one with store
- `priceListZoneFee`
  - unique `(priceListId, zoneId)`
- `hubTemplate`
  - one-to-one with hub
- `zoneFeeTemplateDetail`
  - unique `(templateId, zoneId)`

### 2.4 Operations

- `order`
  - status enum: `pending`, `picked`, `onTheWay`, `delivered`, `returned`
- `orderLog`
  - append-only audit for status and reason changes
- `riderReason`, `storeReason`

- `dispatchRequest`
  - status enum: `pending`, `accepted`, `expired`
- `dispatchRequestLog`
  - offer/response trace per rider
- `trip`
  - status enum: `started`, `onTheWay`, `ended`
- `tripOrder`
  - many-to-many join trip-orders
- `tripLocation`
  - route points with optional order association

### 2.5 Shifts and Availability

- `riderShift`
  - overtime, break time, task scheduling metadata
- `riderAvailabilityLog`
  - unavailability intervals per rider

### 2.6 Finance

- `invoice`
  - unique logical rule: `(storeId, month, year)`
- `invoiceDetails`
  - one-to-one with invoice
- `invoiceOrder`
  - many-to-many invoice-orders

### 2.7 Cross-Cutting Audit

- `auditLog`
  - append-only audit timeline for `api`, `worker`, `system` actions
  - stores actor context, correlation ids, and before/after snapshots
  - supports incident forensics and compliance queries
- `errorLog`
  - append-only operational failure records with entity and actor context
- `jobLog`
  - append-only worker execution records (`completed|failed`) for queue job observability

### 2.8 Loyalty

- `loyaltyAccount`
  - one-to-one with user
  - stores current balance and lifetime totals
- `loyaltyLedger`
  - immutable points movement history (`earn`, `redeem`, `adjust`, `expire`)
- `loyaltyReward`
  - reward catalog with points cost and active window
- `loyaltyRedemption`
  - reward redemption records linked to account + reward

### 2.9 Customer Feedback

- `customerFeedback`
  - one row per `(order, user)` feedback submission
  - stores rating/comment/category and lifecycle status
- `customerFeedbackResolution`
  - records admin/operator resolution history and notes
  - append-only resolution trail per feedback

### 2.10 Reporting

- `reportExportJob`
  - tracks async export lifecycle and resulting file reference
  - stores normalized filter payload and deterministic status transitions

## 3. Suggested Indexes

- `order(status, createdAt)`
- `order(storeId, status, createdAt)`
- `dispatchRequest(status, notifiedAt, createdAt)`
- `trip(status, startedAt)`
- `riderProfile(hubId, isAvailable, onTrip, turn)`
- `invoice(storeId, month, year)` unique
- `auditLog(entityType, entityId, occurredAt)`
- `auditLog(source, action, occurredAt)`
- `auditLog(correlationId)` partial where not null
- `authSession(userId, revokedAt, lastSeenAt DESC)`
- `authSession(refreshJtiHash)` unique
- `userLoginAttempt(userId, occurredAt DESC)`
- `loyaltyAccount(userId)` unique
- `loyaltyLedger(loyaltyAccountId, createdAt DESC)`
- `loyaltyReward(code)` unique
- `loyaltyRedemption(loyaltyAccountId, createdAt DESC)`
- `customerFeedback(orderId, userId)` unique
- `customerFeedback(status, createdAt DESC)`
- `customerFeedbackResolution(feedbackId, createdAt DESC)`
- `reportExportJob(status, createdAt DESC)`
- `reportExportJob(requestedByUserId, createdAt DESC)`
- `reportExportJob(reportType, status, createdAt DESC)`
- `errorLog(entityType, entityId, occurredAt DESC)`
- `jobLog(jobName, occurredAt DESC)`
- `jobLog(jobId, occurredAt DESC)`
- PostGIS indexes:
  - `hub(location)`
  - `store(location)`
  - `tripLocation(location)`

## 4. Integrity Rules

1. A store can have only one price list.
2. A hub can have only one template.
3. A dispatch request must always have one linked trip.
4. Returned orders require reason handling in logs.
5. Accepted dispatch requests must have rider + accepted timestamp.
6. Ended trips cannot have active orders.
7. `auditLog` rows are immutable (append-only, no updates/deletes except retention jobs).
8. Revoked sessions cannot be used to refresh tokens.
9. Loyalty balance cannot go negative.
10. Feedback is unique per `(orderId, userId)` and ratings must remain within configured bounds.
11. Report export job status must follow `queued -> processing -> ready|failed -> expired`.
12. Derived aggregate fields (summary counters/ratings) must be updated deterministically after child-row mutations.
13. Login attempts are append-only (no in-place update/delete), ordered by `occurredAt`.

## 5. Schema Constraints

### 5.1 Purpose

Capture DB constraints that are easy to miss from ERD alone.

### 5.2 Uniqueness Constraints

1. `user.username` unique
2. `riderProfile.hrCode` unique
3. `riderProfile.mobileNo` unique
4. `riderProfile.identityNo` unique
5. `priceList.storeId` unique
6. `hubTemplate.hubId` unique
7. `priceListZoneFee (priceListId, zoneId)` unique
8. `zoneFeeTemplateDetail (templateId, zoneId)` unique
9. `invoice (storeId, month, year)` unique
10. `authSession.refreshJtiHash` unique
11. `loyaltyAccount.userId` unique
12. `loyaltyReward.code` unique
13. `customerFeedback (orderId, userId)` unique

### 5.3 Foreign Key and Delete Policy

Recommended:

- `order -> store`: `RESTRICT`
- `order -> zone`: `RESTRICT`
- `order -> rider`: `SET NULL` if rider removed is allowed, else `RESTRICT`
- `orderLog -> order`: `CASCADE`
- `tripOrder -> trip`: `CASCADE`
- `tripOrder -> order`: `RESTRICT`
- `tripLocation -> trip`: `CASCADE`
- `invoiceOrder -> order`: `RESTRICT`

### 5.4 Check Constraints

1. `hub.radius > 0`
2. `invoice.month BETWEEN 1 AND 12`
3. `riderProfile.rate BETWEEN 0 AND 5`
4. `store.minOrdersPerMonth >= 0`
5. `deliveryFees > 0` where business rule requires
6. `dispatchRequest.acceptedAt IS NOT NULL` when `dispatchRequest.status = 'accepted'`
7. `auditLog.source IN ('api','worker','system')`
8. `auditLog.result IN ('success','failure')`
9. `riderProfile.mobileNo` matches E.164 (`^\+[1-9][0-9]{7,14}$`)
10. If present, `order.customerMobileNo` matches same E.164 rule
11. `authSession.lastSeenAt >= authSession.loginAt`
12. `authSession.revokedAt IS NULL OR authSession.revokedAt >= authSession.loginAt`
13. `loyaltyAccount.pointsBalance >= 0`
14. `loyaltyReward.pointsCost > 0`
15. `loyaltyLedger.pointsAfter >= 0`
16. `customerFeedback.rating BETWEEN 1 AND 5`
17. `customerFeedback.status IN ('open','inReview','resolved','dismissed')`
18. `customerFeedback.resolvedAt IS NOT NULL` when `customerFeedback.status IN ('resolved','dismissed')`
19. `reportExportJob.status IN ('queued','processing','ready','failed','expired')`
20. `reportExportJob.format IN ('json','csv','xlsx')`
21. `reportExportJob.expiresAt IS NULL OR reportExportJob.expiresAt >= reportExportJob.createdAt`
22. `userLoginAttempt.success IN (true,false)`

### 5.5 Partial and Performance Indexes

1. Rider availability:
   - index `(hubId, isAvailable, onTrip, turn)` on `riderProfile`
2. Active dispatch requests:
   - partial index on `dispatchRequest(status)` where `status = 'pending'`
3. Active trips:
   - partial index on `trip(status)` where `status <> 'ended'`
4. Orders by status/date:
   - index `(status, createdAt)`
   - index `(storeId, status, createdAt)`
5. Geospatial:
   - GIST index for geospatial point columns
6. Audit:
   - index `(entityType, entityId, occurredAt DESC)` on `auditLog`
   - index `(source, action, occurredAt DESC)` on `auditLog`
   - partial index `(actorUserId, occurredAt DESC)` where `actorUserId IS NOT NULL`
   - partial index `(correlationId)` where `correlationId IS NOT NULL`
7. Auth sessions:
   - index `(userId, revokedAt, lastSeenAt DESC)` on `authSession`
   - partial index `(userId, lastSeenAt DESC)` where `revokedAt IS NULL`
8. Loyalty:
   - index `(loyaltyAccountId, createdAt DESC)` on `loyaltyLedger`
   - index `(isActive, pointsCost)` on `loyaltyReward`
   - index `(loyaltyAccountId, createdAt DESC)` on `loyaltyRedemption`
9. Feedback:
   - index `(status, createdAt DESC)` on `customerFeedback`
   - index `(orderId, createdAt DESC)` on `customerFeedback`
   - index `(feedbackId, createdAt DESC)` on `customerFeedbackResolution`
10. Reporting:
    - index `(status, createdAt DESC)` on `reportExportJob`
    - index `(requestedByUserId, createdAt DESC)` on `reportExportJob`
    - index `(reportType, status, createdAt DESC)` on `reportExportJob`

### 5.6 Queue Safety Constraints

1. Optional unique turn per hub:
   - unique `(hubId, turn)` where `turn IS NOT NULL`
2. Application-level reindex still required after queue mutations.

### 5.7 Derived Aggregate Maintenance

1. Keep aggregate source rows as the system of record.
2. Recompute aggregates on create/update/delete of contributing rows.
3. If async recompute is used, publish deterministic jobs with idempotency keys.
4. Never accept client-provided aggregate totals as authoritative.
5. Run reconciliation jobs to detect and repair aggregate drift.

### 5.8 Migration Order Recommendations

1. Create base reference tables first.
2. Create dependent tables with nullable foreign keys when needed.
3. Backfill data.
4. Add strict constraints after backfill if required.
5. Create `auditLog` and its indexes before enabling strict audit mode.
6. Create `authSession` indexes before enabling device tracking endpoints.
7. Create `loyaltyAccount` and `loyaltyLedger` before enabling loyalty accrual jobs.
8. Create `customerFeedback` and `customerFeedbackResolution` before enabling feedback endpoints and escalation worker.
9. Create `reportExportJob` before enabling `report-export` async worker.
