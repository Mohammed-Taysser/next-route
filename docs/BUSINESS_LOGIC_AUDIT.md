# Business Logic Audit (Final Review Before Legacy Deletion)

## 1. Audit Goal

Capture critical business logic from the existing backend so the legacy directory can be removed without losing behavior.

## 2. What was reviewed

Reviewed modules:
- `users`, `hubs`, `stores`, `prices`, `orders`, `trips`, `invoices`, `reports`, `utils`
- routing files, models, view actions, serializers, filters
- async/realtime files: queue tasks, websocket consumers, and signals

Key files checked in final pass:
- `trust-django/src/core/urls.py`
- `trust-django/src/users/models.py`
- `trust-django/src/users/views.py`
- `trust-django/src/hubs/views.py`
- `trust-django/src/stores/views.py`
- `trust-django/src/prices/views.py`
- `trust-django/src/orders/models.py`
- `trust-django/src/orders/views.py`
- `trust-django/src/trips/models.py`
- `trust-django/src/trips/views.py`
- `trust-django/src/trips/tasks.py`
- `trust-django/src/orders/tasks.py`
- `trust-django/src/orders/consumers.py`
- `trust-django/src/trips/consumers.py`
- `trust-django/src/invoices/views.py`
- `trust-django/src/reports/views.py`

## 3. Critical logic extracted

### 3.1 Rider queue and dispatch

- Rider eligibility is hub-scoped and availability-based.
- Queue order uses `turn` ascending.
- Request dispatch offers riders one by one with TTL window.
- Accept flow updates request, trip, rider profile, and order assignments atomically.

### 3.2 Shift and availability lifecycle

- Manual availability mode can add/remove rider from queue.
- Location mode updates availability from hub radius check.
- Shift end schedules unavailability and closes open availability logs.
- Overtime extension reschedules pending end-shift task.

### 3.3 Order and return lifecycle

- Order state tracking uses logs, not only final status fields.
- Returned state requires rider reason.
- Store return confirmation creates a secondary return log with store input.
- Delivery timestamp is set from delivered log event.

### 3.4 Trip lifecycle

- Trip linked one-to-one with request.
- Trip end requires no active orders.
- Reassign flow moves active orders to another rider's active trip.
- Trip locations maintain route history with optional order linkage.

### 3.5 Invoicing and reporting

- Invoice uniqueness by store + month + year.
- Only delivered non-invoiced orders are allowed in new invoice associations.
- Invoice fee calculation includes fulfilled fees + unfulfilled minimum-order penalty.
- Reports rely on aggregate queries and date filters.

### 3.6 Realtime behavior

- Orders dashboard updates are broadcast to a shared stats channel.
- Trip route stream receives rider location events.
- Throttle behavior exists for frequent stats pushes.

## 4. Contract mismatches and risk points

1. Endpoint naming mismatch:
- Shift extension route shape differs between API collection and backend action naming.

2. Field-level mismatch:
- Pricing payload examples include fields not reflected in pricing storage model.

3. Implementation inconsistency:
- Route flag naming in trip location flow has a known model/property mismatch risk.

4. Coverage gap:
- Automated tests in legacy backend are mostly placeholders.

## 5. Deletion readiness checklist

Before deleting legacy directory:

1. Confirm `docs/ARD.md` is accepted.
2. Confirm `docs/ERD.md` is accepted.
3. Confirm `docs/API_CONTRACT_SNAPSHOT.md` is accepted.
4. Freeze unresolved contract decisions into `IMPLEMENTATION_DECISIONS.md`.
5. Create Node contract tests from snapshot routes and filters.
6. Keep one archive copy/tag of legacy backend until parity test suite passes.

## 6. Recommended first implementation order

1. Schema first: user/profiles, geo/store/pricing, order/request/trip, invoice/report entities.
2. Core flows: auth, rider availability, request dispatch, order transitions.
3. Realtime and exports.
4. Full contract and concurrency testing.
