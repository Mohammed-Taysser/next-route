# Parity Matrix (Snapshot vs OpenAPI)

## 1. Purpose

Track parity between:

1. `docs/contracts/API_CONTRACT_SNAPSHOT.md` (business contract reference)
2. `docs/OPENAPI.yaml` (implementation contract baseline)

This matrix is prefilled to show current alignment and gaps before implementation starts.

## 2. Comparison Rules

Normalization used for parity checks:

1. path parameter names are normalized (for example `{id}` and `{orderId}` are treated as equivalent)
2. query strings in snapshot endpoint examples are ignored for path matching (for example `?format=...`)
3. trailing slash style is treated as equivalent only when method + normalized path match

## 3. Summary (Prefilled)

| Metric                                                           | Count |
| ---------------------------------------------------------------- | ----: |
| Snapshot explicit method endpoints                               |    78 |
| OpenAPI method endpoints                                         |    55 |
| Explicit method endpoints aligned (normalized)                   |    52 |
| Snapshot explicit method endpoints missing in OpenAPI            |    26 |
| OpenAPI method endpoints not explicit in snapshot                |     3 |
| Snapshot resource paths (no method specified) missing in OpenAPI |    23 |

Status:

1. `Partial` parity
2. enough to start core modules
3. missing endpoints must be added/decided before feature-complete implementation

## 4. Explicit Endpoint Gaps (Snapshot -> Missing in OpenAPI)

| #   | Method  | Snapshot Endpoint (Normalized)                | Domain        | Priority | Suggested Action                         |
| --- | ------- | --------------------------------------------- | ------------- | -------- | ---------------------------------------- |
| 1   | `GET`   | `/api/v1/hubs/{param}/analytics/`             | Hubs          | High     | add to OpenAPI paths                     |
| 2   | `GET`   | `/api/v1/hubs/{param}/get-riders/`            | Hubs          | High     | add to OpenAPI paths                     |
| 3   | `GET`   | `/api/v1/hubs/{param}/get-stores/`            | Hubs          | High     | add to OpenAPI paths                     |
| 4   | `GET`   | `/api/v1/hubs/{param}/served-zones/`          | Hubs          | High     | add to OpenAPI paths                     |
| 5   | `GET`   | `/api/v1/orders/completed/`                   | Orders        | High     | add to OpenAPI paths                     |
| 6   | `GET`   | `/api/v1/orders/rider-reason-choices/`        | Orders        | High     | add to OpenAPI paths                     |
| 7   | `GET`   | `/api/v1/orders/{param}/logs/`                | Orders        | High     | add to OpenAPI paths                     |
| 8   | `GET`   | `/api/v1/orders/{param}/route/`               | Orders        | High     | add to OpenAPI paths                     |
| 9   | `GET`   | `/api/v1/riders/no-hub-assigned/`             | Riders        | High     | add to OpenAPI paths                     |
| 10  | `GET`   | `/api/v1/riders/{param}/get-active-request/`  | Riders        | High     | add to OpenAPI paths                     |
| 11  | `GET`   | `/api/v1/riders/{param}/get-hub-geofence/`    | Riders        | High     | add to OpenAPI paths                     |
| 12  | `GET`   | `/api/v1/riders/{param}/get-previous-trips/`  | Riders        | High     | add to OpenAPI paths                     |
| 13  | `GET`   | `/api/v1/riders/{param}/orders-statistics/`   | Riders        | High     | add to OpenAPI paths                     |
| 14  | `GET`   | `/api/v1/stores/{param}/analytics/`           | Stores        | High     | add to OpenAPI paths                     |
| 15  | `GET`   | `/api/v1/stores/{param}/zones-prices/`        | Stores        | High     | add to OpenAPI paths                     |
| 16  | `GET`   | `/api/v1/trips/{param}/get-completed-orders/` | Trips         | High     | add to OpenAPI paths                     |
| 17  | `GET`   | `/api/v1/trips/{param}/orders/`               | Trips         | High     | add to OpenAPI paths                     |
| 18  | `GET`   | `/api/v1/trips/{param}/route/`                | Trips         | High     | add to OpenAPI paths                     |
| 19  | `PATCH` | `/api/v1/riders/{param}/extend-shift/`        | Riders/Shifts | High     | add to OpenAPI paths                     |
| 20  | `POST`  | `/api/v1/forgot-password/`                    | Auth          | High     | add to OpenAPI paths                     |
| 21  | `POST`  | `/api/v1/hubs/{param}/add-rider/`             | Hubs          | High     | add to OpenAPI paths                     |
| 22  | `POST`  | `/api/v1/hubs/{param}/remove-rider/`          | Hubs          | High     | add to OpenAPI paths                     |
| 23  | `POST`  | `/api/v1/invoices/{param}/submit-invoice/`    | Invoices      | High     | add to OpenAPI paths                     |
| 24  | `POST`  | `/api/v1/reset-password/`                     | Auth          | High     | add to OpenAPI paths                     |
| 25  | `POST`  | `/api/v1/riders/{param}/end-shift/`           | Riders/Shifts | High     | add to OpenAPI paths                     |
| 26  | `PUT`   | `/api/v1/riders/{param}/clear-device-id/`     | Riders        | Medium   | keep/replace decision and update OpenAPI |

## 5. OpenAPI Method Entries Not Explicit in Snapshot

These are not strict conflicts; snapshot has resource-level paths that imply them.

| #   | Method | OpenAPI Endpoint             | Snapshot Coverage                        | Action                                                        |
| --- | ------ | ---------------------------- | ---------------------------------------- | ------------------------------------------------------------- |
| 1   | `GET`  | `/api/v1/dispatch-requests/` | path-only (`/api/v1/dispatch-requests/`) | mark as aligned after method is explicitly listed in snapshot |
| 2   | `POST` | `/api/v1/invoices/`          | path-only (`/api/v1/invoices/`)          | mark as aligned after method is explicitly listed in snapshot |
| 3   | `POST` | `/api/v1/dispatch-requests/` | path-only (`/api/v1/dispatch-requests/`) | mark as aligned after method is explicitly listed in snapshot |

## 6. Snapshot Resource Paths Missing in OpenAPI

Snapshot includes these resource families without explicit methods; OpenAPI has no matching path entries yet.

| #   | Snapshot Path                   | Domain            | Priority | Action                              |
| --- | ------------------------------- | ----------------- | -------- | ----------------------------------- |
| 1   | `/api/v1/areas/`                | Geography         | Medium   | define methods + schemas in OpenAPI |
| 2   | `/api/v1/brand-users/`          | Users             | Medium   | define methods + schemas in OpenAPI |
| 3   | `/api/v1/brands/`               | Brands            | Medium   | define methods + schemas in OpenAPI |
| 4   | `/api/v1/cities/`               | Geography         | Medium   | define methods + schemas in OpenAPI |
| 5   | `/api/v1/hub-managers/`         | Users             | Medium   | define methods + schemas in OpenAPI |
| 6   | `/api/v1/hub-templates/`        | Pricing/Templates | Medium   | define methods + schemas in OpenAPI |
| 7   | `/api/v1/hubs/`                 | Hubs              | High     | define methods + schemas in OpenAPI |
| 8   | `/api/v1/invoice-details/`      | Invoices          | Medium   | define methods + schemas in OpenAPI |
| 9   | `/api/v1/operators/`            | Users             | Medium   | define methods + schemas in OpenAPI |
| 10  | `/api/v1/orders/`               | Orders            | High     | define methods + schemas in OpenAPI |
| 11  | `/api/v1/permissions/`          | Auth/RBAC         | Medium   | define methods + schemas in OpenAPI |
| 12  | `/api/v1/price-list-zone-fees/` | Pricing           | Medium   | define methods + schemas in OpenAPI |
| 13  | `/api/v1/prices/`               | Pricing           | Medium   | define methods + schemas in OpenAPI |
| 14  | `/api/v1/rider-reasons/`        | Reasons           | Medium   | define methods + schemas in OpenAPI |
| 15  | `/api/v1/riders-shifts/`        | Riders/Shifts     | High     | define methods + schemas in OpenAPI |
| 16  | `/api/v1/riders/`               | Riders            | High     | define methods + schemas in OpenAPI |
| 17  | `/api/v1/store-reasons/`        | Reasons           | Medium   | define methods + schemas in OpenAPI |
| 18  | `/api/v1/store-users/`          | Users             | Medium   | define methods + schemas in OpenAPI |
| 19  | `/api/v1/stores/`               | Stores            | High     | define methods + schemas in OpenAPI |
| 20  | `/api/v1/template-zones-fees/`  | Pricing/Templates | Medium   | define methods + schemas in OpenAPI |
| 21  | `/api/v1/trips/`                | Trips             | High     | define methods + schemas in OpenAPI |
| 22  | `/api/v1/users/`                | Users             | Medium   | define methods + schemas in OpenAPI |
| 23  | `/api/v1/zones/`                | Geography         | Medium   | define methods + schemas in OpenAPI |

## 7. Non-Blocking Normalization Differences (Already Accounted For)

1. path param naming differences:
   - snapshot uses `{id}` in several places while OpenAPI uses typed names (`{orderId}`, `{tripId}`, `{auditId}`, `{dispatchRequestId}`, `{riderId}`)

2. export query representation:
   - snapshot examples include `?format=json|csv|xlsx` in URL
   - OpenAPI models `format` as query parameter component

3. update availability query example:
   - snapshot shows `?manual=true|false` inline
   - OpenAPI has endpoint path and parameters modeled separately

4. super-admin impersonation endpoint:
   - `POST /api/v1/auth/switch-user/` is present in both snapshot and OpenAPI
   - access scope is `SUPER_ADMIN` only and must remain consistent with RBAC docs

## 8. Contract Flags (High-Risk Items to Lock Before Build)

1. finalize whether `PUT /riders/{id}/clear-device-id/` stays, is renamed, or removed
2. decide final riders shift endpoint set (`extend-shift`, `end-shift`, collection actions)
3. lock forgot/reset password endpoint schemas in OpenAPI
4. lock full CRUD coverage for user/hub/store/order/trip/resource collections currently path-only in snapshot
5. keep `switch-user` request/response/audit context aligned across snapshot, OpenAPI, RBAC, and error catalog

## 9. Completion Checklist

Mark done when:

1. all 26 explicit missing endpoints are added or intentionally deprecated with decision references
2. all 23 path-only resource families have explicit method contracts in OpenAPI
3. `docs/architecture/IMPLEMENTATION_DECISIONS.md` pending items tied to endpoint changes are resolved
4. this matrix status moves from `Partial` to `Complete`

## 10. Recent Parity Notes

1. `switch-user` parity is now aligned at contract level:
   - snapshot includes `POST /api/v1/auth/switch-user/` (`SUPER_ADMIN` only)
   - OpenAPI includes `/auth/switch-user/` with request and response schemas
2. role enum parity now includes `SUPER_ADMIN` in auth user schemas and role contracts.
3. auth recovery parity was improved:
   - snapshot and OpenAPI now include `POST /forgot-password/` and `POST /reset-password/`
   - snapshot and OpenAPI now include `POST /auth/verify-reset-token/`
4. email verification lifecycle contract is now explicit in both snapshot and OpenAPI:
   - `POST /auth/email-verification/send/`
   - `POST /auth/email-verification/verify/`
5. health contracts were added to baseline docs/OpenAPI (`/health`, `/ready`) and should be treated as operational platform endpoints.
6. remaining parity gaps are unchanged for unrelated endpoint families and still tracked in sections 4 and 6.
