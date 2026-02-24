# Rider Selection and Concurrency Notes

State machine reference:

1. `docs/domain/STATE_MACHINES.md`
2. rider eligibility, dispatch request acceptance, and trip-end behavior must follow the dispatchRequest/trip/availability machines.

## 1. Current selection behavior (from extracted logic)

Current behavior is queue-first, not nearest-first:

1. Filter eligible riders by:
   - same hub as dispatch request store
   - `isAvailable = true`
   - `onTrip = false`

2. Order by queue turn:
   - ascending `turn` value

3. Offer dispatch request sequentially:
   - send offer to one rider
   - wait offer TTL (historically ~30s)
   - if no accept, move to next rider

This guarantees fairness by queue order but does not optimize for nearest distance.

## 2. How to get nearest riders (Node target)

If you want nearest-rider selection, use PostGIS distance from rider last known location to target point (usually store or first order location).

Required data:

- `riderProfile.currentLocation` as `geography(Point, 4326)` or `geometry(Point, 4326)`
- target point for dispatch request

Example SQL (PostGIS):

```sql
SELECT
  u.id AS "riderId",
  rp.turn,
  ST_Distance(rp."currentLocation"::geography, ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography) AS "distanceM"
FROM "riderProfile" rp
JOIN "user" u ON u.id = rp."userId"
WHERE rp."hubId" = $3
  AND rp."isAvailable" = true
  AND rp."onTrip" = false
  AND rp."currentLocation" IS NOT NULL
ORDER BY "distanceM" ASC
LIMIT $4;
```

## 3. Recommended selection strategy

Use one of these strategies and lock it in `docs/architecture/IMPLEMENTATION_DECISIONS.md`:

1. Queue only
   - order by `turn`
   - pros: fairness and predictable assignment
   - cons: not route-optimized

2. Nearest only
   - order by distance
   - pros: delivery speed
   - cons: fairness drift (same riders get most trips)

3. Hybrid (recommended)
   - compute shortlist by distance (top N)
   - apply fairness weighting using turn/last-assigned time
   - pick best score

Example hybrid score:

- `score = (distanceM * 0.7) + (queueRank * 0.2) + (activeLoad * 0.1)`
- lowest score wins

## 4. Race conditions you must handle

### 4.1 Double accept on same dispatch request

Problem:

- two riders accept nearly at the same time

Mitigation:

- Redis lock: `lock:dispatchRequest:{id}:accept` with short TTL
- DB transaction with `SELECT ... FOR UPDATE` on dispatch request row
- reject second accept with deterministic error

### 4.2 Stale availability

Problem:

- rider accepted but already unavailable/on another trip

Mitigation:

- re-check rider state inside transaction at accept-time
- enforce DB constraints/checks where possible

### 4.3 Duplicate offers from multiple workers

Problem:

- same dispatch request dispatched by two workers after retry/restart

Mitigation:

- one active dispatch job per dispatch request (`jobId = dispatchRequestId`)
- dispatch request state check (`pending`) before each offer
- idempotent event emit key: `offer:{dispatchRequestId}:{riderId}:{attempt}`

### 4.4 Queue corruption (`turn` collisions/gaps)

Problem:

- concurrent updates create duplicate turns or gaps

Mitigation:

- update queue within transaction
- periodic queue-reindex job per hub
- unique index `(hubId, turn)` with nullable handling rules

### 4.5 Accept after expiry timeout

Problem:

- late socket accept after dispatch request moved to next rider or expired

Mitigation:

- validate accept window (`notifiedAt + ttl >= now`)
- validate current offered rider id or offer token
- otherwise reject as stale

### 4.6 Reassign/order mutation conflict

Problem:

- order reassigned while status changes or trip ends

Mitigation:

- row-level locks on affected trip + orders
- allow reassign only for active order statuses

## 5. Atomic accept flow (recommended)

```text
acquire redis lock (dispatch request accept)
begin transaction
  lock dispatchRequest row
  assert dispatchRequest.status = pending
  assert dispatchRequest still in offer window
  lock riderProfile row
  assert rider available and not onTrip
  set dispatchRequest.status = accepted, acceptedAt
  bind rider to trip
  set riderProfile.onTrip = true, turn = null
  set trip orders riderId
  reindex queue for hub
commit
emit socket events (dispatchRequest.accepted, trip.updated)
release lock
```

## 6. Practical defaults to start

- Offer TTL: `30s`
- Max riders checked per dispatch request cycle: `10`
- Dispatch retry cycles before expired: `3` to `5`
- Lock TTL: `5s` to `10s` (renew while in transaction if needed)

## 7. Geo Query API Pattern (recommended)

For map and dispatch diagnostics, expose two read endpoints with shared validation:

1. `GET /api/v1/riders/nearby`
   - required query: `latitude`, `longitude`, `radius`, `unit`
   - optional query: `hubId`, `limit` (with max cap)
   - behavior: return eligible riders sorted by `distanceM`

2. `GET /api/v1/riders/distance`
   - required query: `latitude`, `longitude`, `riderId`
   - optional query: `unit` (`km` or `mi`)
   - behavior: return computed distance for a single rider

Validation rules:

1. reject missing geo inputs with deterministic `VALIDATION_ERROR`
2. reject unsupported `unit` with deterministic `VALIDATION_ERROR`
3. reject invalid coordinates and negative radius
4. enforce per-endpoint max `limit` to prevent expensive full scans

Implementation notes:

1. keep distance computation in SQL (PostGIS) to avoid app-side loops
2. always apply eligibility filters before ordering by distance
3. add geospatial + availability indexes to keep response latency stable
