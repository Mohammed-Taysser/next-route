# Loyalty Program Integration

## 1. Purpose

Define loyalty behavior for the Node API:

1. points accrual from eligible business actions
2. points redemption against configured rewards
3. full ledger/audit traceability

Reference specification:

- `docs/operations/SCRIPTS_ARCHIVE.md#2-mapping`

## 2. Scope

In scope:

1. per-user loyalty account
2. immutable loyalty ledger entries
3. rewards catalog and redemption flow
4. admin/operator adjustment flow
5. points expiry job

Out of scope:

1. external wallet/payments integration
2. coupon engines outside loyalty reward redemption

## 3. Endpoints

Authenticated self-service:

1. `GET /api/v1/loyalty/account/`
2. `GET /api/v1/loyalty/ledger/`
3. `GET /api/v1/loyalty/rewards/`
4. `POST /api/v1/loyalty/rewards/{rewardId}/redeem/`

Admin/operator:

1. `POST /api/v1/loyalty/adjust/`

## 4. Core Rules

1. `earn` events increase balance and lifetime earned.
2. `redeem` events decrease balance; balance cannot go negative.
3. all balance changes must write immutable ledger entries.
4. redemptions and adjustments are idempotent by client/system idempotency key.
5. reward must be active and within availability window to redeem.
6. points expiry is processed by worker and recorded as `expire` ledger entry.

## 5. Data Model

1. `loyaltyAccount`
   - `userId` unique
   - `pointsBalance`
   - `lifetimeEarned`
   - `lifetimeRedeemed`
   - `tier`

2. `loyaltyLedger`
   - `loyaltyAccountId`
   - `entryType` (`earn|redeem|adjust|expire`)
   - `pointsDelta`, `pointsBefore`, `pointsAfter`
   - `sourceType`, `sourceId`
   - `metadata`

3. `loyaltyReward`
   - `code` unique
   - `name`
   - `pointsCost`
   - `isActive`
   - `startsAt`, `endsAt`

4. `loyaltyRedemption`
   - `loyaltyAccountId`
   - `rewardId`
   - `pointsSpent`
   - `status`

## 6. Error Codes

1. `LOYALTY_DISABLED`
2. `LOYALTY_ACCOUNT_NOT_FOUND`
3. `LOYALTY_REWARD_NOT_FOUND`
4. `LOYALTY_REWARD_INACTIVE`
5. `LOYALTY_POINTS_INSUFFICIENT`
6. `LOYALTY_REDEEM_LIMIT_REACHED`
7. `LOYALTY_ADJUSTMENT_INVALID`
8. `LOYALTY_IDEMPOTENCY_CONFLICT`
9. `LOYALTY_NEGATIVE_BALANCE_BLOCKED`

## 7. Audit Requirements

1. `loyalty.pointsEarned`
2. `loyalty.pointsRedeemed`
3. `loyalty.pointsAdjusted`
4. `loyalty.pointsExpired`

Include:

- `actorUserId` or `actorService`
- `loyaltyAccountId`
- `entryType`
- `pointsDelta`
- `correlationId`

## 8. Queue/Event Integration

Worker jobs:

1. `loyalty-points-expire`

Optional internal events:

1. `loyalty.balance.updated`
2. `loyalty.redemption.created`

## 9. Required Configuration

1. `LOYALTY_ENABLED`
2. `LOYALTY_EARN_RATE_PER_CURRENCY`
3. `LOYALTY_MIN_ORDER_AMOUNT_FOR_POINTS`
4. `LOYALTY_REWARD_REDEEM_ENABLED`
5. `LOYALTY_POINTS_EXPIRY_DAYS`
6. `LOYALTY_DEFAULT_TIER`
7. `LOYALTY_TIER_THRESHOLDS_JSON`
8. `LOYALTY_ADJUST_MAX_ABS_POINTS`
9. `LOYALTY_ENTRY_IDEMPOTENCY_TTL_HOURS`

## 10. Test Checklist

1. account endpoint returns deterministic balance fields.
2. earn flow creates ledger entry and updates balance.
3. redeem fails when points are insufficient.
4. redeem succeeds once per idempotency key.
5. admin adjust respects max absolute adjustment policy.
6. expiry job decreases points and writes ledger + audit record.
