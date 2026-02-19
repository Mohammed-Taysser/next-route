# Schema Constraints

## 1. Purpose

Capture DB constraints that are easy to miss from ERD alone.

## 2. Uniqueness Constraints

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

## 3. Foreign Key and Delete Policy

Recommended:

- `order -> store`: `RESTRICT`
- `order -> zone`: `RESTRICT`
- `order -> rider`: `SET NULL` if rider removed is allowed, else `RESTRICT`
- `orderLog -> order`: `CASCADE`
- `tripOrder -> trip`: `CASCADE`
- `tripOrder -> order`: `RESTRICT`
- `tripLocation -> trip`: `CASCADE`
- `invoiceOrder -> order`: `RESTRICT`

## 4. Check Constraints

1. `hub.radius > 0`
2. `invoice.month BETWEEN 1 AND 12`
3. `riderProfile.rate BETWEEN 0 AND 5`
4. `store.minOrdersPerMonth >= 0`
5. `deliveryFees > 0` where business rule requires
6. `request.acceptedAt IS NOT NULL` when `request.status = 'accepted'`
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

## 5. Partial and Performance Indexes

1. Rider availability:
- index `(hubId, isAvailable, onTrip, turn)` on `riderProfile`

2. Active requests:
- partial index on `request(status)` where `status = 'pending'`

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

## 6. Queue Safety Constraints

1. Optional unique turn per hub:
- unique `(hubId, turn)` where `turn IS NOT NULL`

2. Application-level reindex still required after queue mutations.

## 7. Migration Order Recommendations

1. Create base reference tables first.
2. Create dependent tables with nullable foreign keys when needed.
3. Backfill data.
4. Add strict constraints after backfill if required.
5. Create `auditLog` and its indexes before enabling strict audit mode.
6. Create `authSession` indexes before enabling device tracking endpoints.
7. Create `loyaltyAccount` and `loyaltyLedger` before enabling loyalty accrual jobs.
8. Create `customerFeedback` and `customerFeedbackResolution` before enabling feedback endpoints and escalation worker.
9. Create `reportExportJob` before enabling `report-export` async worker.
