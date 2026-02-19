# Data Transition Plan

## 1. Purpose

Define how to move data safely from the current backend database to the new Node schema.

## 2. Strategy

- Use expand-then-switch rollout.
- Keep old system as source of truth during backfill.
- Validate parity before write cutover.

## 3. Phases

### Phase A: Inventory and Mapping

Deliverables:
- table mapping sheet: source table -> target table
- field mapping and transform rules
- enum mapping (`order`, `request`, `trip`, `role`, `loyaltyEntryType`, `loyaltyTier`, `feedbackStatus`, `feedbackCategory`)

### Phase B: Backfill Pipeline

1. Export source data in deterministic order.
2. Transform to target schema.
3. Import in FK-safe order:
- users/profiles
- geo + org tables
- pricing
- orders/reasons/logs
- requests/trips/locations/logs
- shifts/availability logs
- invoices/details/orders
- loyalty accounts/ledger/rewards/redemptions
- customer feedback/resolutions
- report export jobs (optional; migrate only if historical download tracking is required)
- monitoring aggregates are rebuilt after cutover (not migrated as source-of-truth data)

### Phase C: Validation

Run parity checks:
- row counts per entity
- FK integrity checks
- state distribution checks by enum
- sampled API output parity for critical endpoints

### Phase D: Delta Sync Window

- sync records changed after initial backfill
- re-run parity checks

### Phase E: Cutover

1. Freeze writes on old backend.
2. Run final delta sync.
3. Enable writes on new backend.
4. Keep rollback window open.

## 4. Mapping Rules (Examples)

1. IDs:
- preserve ids where possible to simplify foreign key mappings.

2. Files:
- move media files to new local upload root
- keep relative path format stable

3. Date/times:
- normalize to UTC in target

4. Nullability:
- preserve null semantics exactly for optional relations

## 5. Validation SQL Examples

```sql
-- row count parity
SELECT 'orders' AS t, COUNT(*) FROM source.orders
UNION ALL
SELECT 'orders', COUNT(*) FROM target.order;
```

```sql
-- enum distribution parity
SELECT status, COUNT(*) FROM target.order GROUP BY status ORDER BY status;
```

```sql
-- orphan check
SELECT o.id
FROM target.order o
LEFT JOIN target.store s ON s.id = o.storeId
WHERE s.id IS NULL;
```

## 6. Rollback Plan

1. Keep old backend deployment ready.
2. Keep pre-cutover DB backup.
3. If critical issue appears:
- route traffic back to old backend
- stop new writes
- investigate and patch

## 7. Acceptance Criteria

1. Critical entities have 100% row parity.
2. No orphan foreign keys.
3. Key API parity checks pass.
4. Dispatch and acceptance workflow smoke tests pass on new system.
