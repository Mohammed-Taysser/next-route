# RBAC Matrix

## 1. Roles

- `SUPER_ADMIN`
- `ADMIN`
- `OPERATOR`
- `HUB_MANAGER`
- `RIDER`
- `STORE_USER`
- `BRAND_USER`

## 2. Notes

- This matrix is the Node target policy baseline.
- Some endpoints also require object-level checks (same hub/store ownership).
- If endpoint-level permission differs from action-level business rules, action-level checks take priority.
- `SUPER_ADMIN` has platform-wide access and can execute controlled impersonation flows.

## 3. Endpoint Family Access

| Endpoint Family                                                                                  | SUPER_ADMIN | ADMIN | OPERATOR | HUB_MANAGER | RIDER       | STORE_USER       | BRAND_USER       | Notes                                                                              |
| ------------------------------------------------------------------------------------------------ | ----------- | ----- | -------- | ----------- | ----------- | ---------------- | ---------------- | ---------------------------------------------------------------------------------- |
| Auth (`/login`, `/token/refresh`, `/auth/social/*`)                                              | Y           | Y     | Y        | Y           | Y           | Y                | Y                | Login subject must be active                                                       |
| Auth switch user (`/auth/switch-user/`)                                                          | Y           | N     | N        | N           | N           | N                | N                | Impersonation flow; must write mandatory audit log with actor + target             |
| MFA verify/recovery (`/mfa/challenge`, `/mfa/verify`, `/mfa/recovery`)                           | Y           | Y     | Y        | Y           | Y           | Y                | Y                | Public flow bound to login challenge context                                       |
| MFA self-service (`/mfa/enroll/*`, `/mfa/disable`, `/mfa/recovery-codes/rotate`)                 | Y           | Self  | Self     | Self        | Self        | Self             | Self             | Authenticated user manages own MFA; `SUPER_ADMIN` can manage through impersonation |
| Auth devices (`/auth/devices/*`)                                                                 | Y           | Self  | Self     | Self        | Self        | Self             | Self             | Self-service for regular roles; `SUPER_ADMIN` can manage any session               |
| Loyalty self-service (`/loyalty/account`, `/loyalty/ledger`, `/loyalty/rewards/*`)               | Y           | Self  | Self     | Self        | Self        | Self             | Self             | Users redeem for own account; `SUPER_ADMIN` has full support scope                 |
| Loyalty admin adjust (`/loyalty/adjust`)                                                         | Y           | Y     | Y        | N           | N           | N                | N                | Explicit audit trail required                                                      |
| Feedback self-service (`/orders/{orderId}/feedback`, `/feedback/mine`, `/feedback/{feedbackId}`) | Y           | Self  | Self     | Self        | Self        | Self             | Self             | Users submit/view/edit own feedback                                                |
| Feedback moderation (`/feedback`, `/feedback/{feedbackId}/resolve`)                              | Y           | Y     | Y        | Y           | N           | N                | N                | Admin/operator/hub manager by scope policy                                         |
| Performance summary (`/monitoring/performance/*`)                                                | Y           | Y     | Y        | Y           | N           | N                | N                | Privileged operational visibility endpoints only                                   |
| Metrics scrape (`/metrics`)                                                                      | N/A         | N/A   | N/A      | N/A         | N/A         | N/A              | N/A              | Infra-only access via network/token policy                                         |
| Users CRUD (`/users`)                                                                            | Y           | Y     | Y        | N           | N           | N                | N                | Operators limited by policy if needed                                              |
| Operators (`/operators`)                                                                         | Y           | Y     | Y        | N           | N           | N                | N                |                                                                                    |
| Hub Managers (`/hub-managers`)                                                                   | Y           | Y     | Y        | N           | N           | N                | N                |                                                                                    |
| Riders list/detail (`/riders`)                                                                   | Y           | Y     | Y        | Y           | Self        | N                | N                | HUB_MANAGER must be same hub                                                       |
| Rider update availability                                                                        | Y           | N     | N        | N           | Self        | N                | N                | Rider-only action except privileged override                                       |
| Rider clear device id                                                                            | Y           | Y     | Y        | N           | N           | N                | N                | Operator/admin privileged action                                                   |
| Rider shift extend                                                                               | Y           | Y     | Y        | Y           | N           | N                | N                | HUB_MANAGER only for same hub                                                      |
| Rider shift end                                                                                  | Y           | Y     | Y        | Y           | Self        | N                | N                | Rider self or privileged side                                                      |
| Permissions endpoints (`/permissions`)                                                           | Y           | Y     | N        | N           | N           | N                | N                | Current-user-permissions can be authenticated roles                                |
| Hubs/Zones/Cities/Areas CRUD                                                                     | Y           | Y     | Y        | Y           | N           | N                | N                | HUB_MANAGER restricted to managed hubs where applicable                            |
| Hub analytics/get-riders/get-stores                                                              | Y           | Y     | Y        | Y           | N           | N                | N                |                                                                                    |
| Brands CRUD                                                                                      | Y           | Y     | Y        | N           | N           | N                | N                |                                                                                    |
| Stores CRUD                                                                                      | Y           | Y     | Y        | Y           | N           | STORE_USER scope | BRAND_USER scope | STORE_USER/BRAND_USER filtered by ownership                                        |
| Store analytics/zones-prices                                                                     | Y           | Y     | Y        | Y           | N           | STORE_USER scope | BRAND_USER scope |                                                                                    |
| Store adjust-delivery-fees                                                                       | Y           | Y     | Y        | N           | N           | N                | N                |                                                                                    |
| Prices/Templates CRUD                                                                            | Y           | Y     | Y        | Y           | N           | STORE_USER read  | BRAND_USER read  | Write usually privileged roles                                                     |
| Orders CRUD/list                                                                                 | Y           | Y     | Y        | Y           | RIDER scope | STORE_USER scope | BRAND_USER scope | Scope = ownership-based                                                            |
| Order change-status                                                                              | Y           | Y     | Y        | Y           | RIDER scope | N                | N                | Return requires reason                                                             |
| Order confirm-return                                                                             | Y           | Y     | Y        | Y           | N           | STORE_USER scope | N                |                                                                                    |
| Rider/store reasons CRUD                                                                         | Y           | Y     | Y        | Y           | N           | N                | N                |                                                                                    |
| Requests CRUD                                                                                    | Y           | Y     | Y        | Y           | N           | STORE_USER scope | N                | STORE_USER create for own store                                                    |
| Requests accept                                                                                  | Y           | N     | N        | N           | Self        | N                | N                | Rider-only action except privileged override                                       |
| Trips CRUD                                                                                       | Y           | Y     | Y        | Y           | RIDER scope | STORE_USER read  | BRAND_USER read  |                                                                                    |
| Trips end/reassign                                                                               | Y           | Y     | Y        | Y           | RIDER scope | N                | N                |                                                                                    |
| Invoices CRUD                                                                                    | Y           | Y     | Y        | Y           | N           | STORE_USER scope | BRAND_USER scope |                                                                                    |
| Invoice calculate/submit/export                                                                  | Y           | Y     | Y        | Y           | N           | STORE_USER scope | BRAND_USER scope |                                                                                    |
| Reports (rider/store/availability)                                                               | Y           | Y     | Y        | Y           | N           | N                | N                | Role + report permission flags                                                     |
| Report export jobs (`/reports/jobs/*`)                                                           | Y           | Y     | Y        | Y           | N           | N                | N                | Create/status checks follow report scope policy                                    |
| Audit logs read/export                                                                           | Y           | Y     | Y        | N           | N           | N                | N                | Sensitive fields redacted; operators scoped by policy                              |

## 4. Object-Level Rule Checklist

1. Hub manager can only act within managed hubs.
2. Store user can only read/write own store resources.
3. Brand user can only access stores under owned brand.
4. Rider can only mutate own rider actions.
5. Request accept must match currently offered rider/session.
6. Loyalty actions must always be scoped to current user account unless admin/operator adjust endpoint.
7. Feedback edit/list actions must enforce owner scope except moderation endpoints.
8. Monitoring endpoints must be denied for non-privileged roles even when authenticated.
9. Report queries and export jobs must enforce hub/store scope for privileged roles.
10. `SUPER_ADMIN` bypass actions must always emit explicit audit fields (`actorUserId`, `impersonatedUserId`, `reason`).

## 5. Permission Claims Recommendation

JWT claims:

- `sub` (user id)
- `role`
- `hubIds` (for `HUB_MANAGER` if multiple hubs)
- `storeIds` (for `STORE_USER`)
- `brandId` (for `BRAND_USER`)
- `actorUserId` (required when acting via `switch-user` impersonation)
- `impersonatedUserId` (present only during impersonation)
- `isImpersonating` (boolean)
- optional `permissions[]` for fine-grained actions

## 6. Permission Key Model and Group Templates

Use a deterministic permission-key grammar for fine-grained authorization:

1. format: `{action}:{module}`
2. action allowlist: `add`, `view`, `update`, `delete`, `export`, `import`
3. module allowlist (Node target): `user`, `rider`, `store`, `order`, `request`, `trip`, `invoice`, `report`, `permission`, `loyalty`, `feedback`

Examples:

1. `view:order`
2. `update:trip`
3. `export:report`
4. `add:permission`

Permission groups (template-driven):

1. `SuperAdmin`
   - full action set for all modules
2. `OperationsManager`
   - full CRUD + export for `order`, `request`, `trip`, `report`
3. `StoreManager`
   - `view/add/update` for store-scoped `order` and `invoice`; `view` for reports
4. `SupportManager`
   - `view` user/order/request/trip + scoped `update` for operational interventions

Role mapping policy:

1. roles can inherit one or more permission groups
2. direct user permissions are additive overrides
3. deny-by-default when no permission key matches required action
4. role/group assignment changes must emit audit records

## 7. Authorization Enforcement Pipeline (Required Order)

Apply this order for every protected API route and worker mutation:

1. authenticate identity/session token
2. verify account security state (`active`, not blocked, email-verified when policy requires)
3. evaluate route-level role allowlist
4. evaluate permission key requirement (`{action}:{module}`)
5. evaluate object scope (`hubId`, `storeId`, ownership, tenant boundary)
6. evaluate state-machine/business guards
7. execute mutation/read
8. write audit trail with actor context

Rules:

1. fail fast at first denied step with deterministic error code
2. no handler/service business logic before steps 1-5 pass
3. `SUPER_ADMIN` bypass still writes mandatory audit fields and reason where required
4. policy evaluation inputs must use normalized IDs from validated params/query/body only
