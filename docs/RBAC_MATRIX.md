# RBAC Matrix

## 1. Roles

- `A`: Admin
- `O`: Operator
- `HM`: Hub Manager
- `R`: Rider
- `SU`: Store User
- `BU`: Brand User

## 2. Notes

- This matrix is the Node target policy baseline.
- Some endpoints also require object-level checks (same hub/store ownership).
- If endpoint-level permission differs from action-level business rules, action-level checks take priority.

## 3. Endpoint Family Access

| Endpoint Family | A | O | HM | R | SU | BU | Notes |
|---|---|---|---|---|---|---|---|
| Auth (`/login`, `/token/refresh`, `/auth/social/*`) | Y | Y | Y | Y | Y | Y | Login subject must be active |
| MFA verify/recovery (`/mfa/challenge`, `/mfa/verify`, `/mfa/recovery`) | Y | Y | Y | Y | Y | Y | Public flow bound to login challenge context |
| MFA self-service (`/mfa/enroll/*`, `/mfa/disable`, `/mfa/recovery-codes/rotate`) | Self | Self | Self | Self | Self | Self | Authenticated user can manage own MFA only |
| Auth devices (`/auth/devices/*`) | Self | Self | Self | Self | Self | Self | Authenticated user can list/revoke own sessions only |
| Loyalty self-service (`/loyalty/account`, `/loyalty/ledger`, `/loyalty/rewards/*`) | Self | Self | Self | Self | Self | Self | Users can view and redeem for own loyalty account only |
| Loyalty admin adjust (`/loyalty/adjust`) | Y | Y | N | N | N | N | Admin/operator only with explicit audit trail |
| Feedback self-service (`/orders/{orderId}/feedback`, `/feedback/mine`, `/feedback/{feedbackId}`) | Self | Self | Self | Self | Self | Self | Users can submit/view/edit only their own feedback |
| Feedback moderation (`/feedback`, `/feedback/{feedbackId}/resolve`) | Y | Y | Y | N | N | N | Admin/operator/hub manager by scope policy |
| Performance summary (`/monitoring/performance/*`) | Y | Y | Y | N | N | N | Privileged operational visibility endpoints only |
| Metrics scrape (`/metrics`) | N/A | N/A | N/A | N/A | N/A | N/A | Infra-only access via network/token policy |
| Users CRUD (`/users`) | Y | Y | N | N | N | N | Operators limited by policy if needed |
| Operators (`/operators`) | Y | Y | N | N | N | N | |
| Hub Managers (`/hub-managers`) | Y | Y | N | N | N | N | |
| Riders list/detail (`/riders`) | Y | Y | Y | Self | N | N | HM must be same hub |
| Rider update availability | N | N | N | Self | N | N | Rider-only action |
| Rider clear device id | Y | Y | N | N | N | N | Operator/Admin action |
| Rider shift extend | Y | Y | Y | N | N | N | HM only for same hub |
| Rider shift end | Y | Y | Y | Self | N | N | Rider self or operator side |
| Permissions endpoints (`/permissions`) | Y | N | N | N | N | N | Current-user-permissions can be authenticated roles |
| Hubs/Zones/Cities/Areas CRUD | Y | Y | Y | N | N | N | HM restricted to managed hubs where applicable |
| Hub analytics/get-riders/get-stores | Y | Y | Y | N | N | N | |
| Brands CRUD | Y | Y | N | N | N | N | |
| Stores CRUD | Y | Y | Y | N | SU scope | BU scope | SU/BU filtered by ownership |
| Store analytics/zones-prices | Y | Y | Y | N | SU scope | BU scope | |
| Store adjust-delivery-fees | Y | Y | N | N | N | N | |
| Prices/Templates CRUD | Y | Y | Y | N | SU read | BU read | Write usually admin/operator |
| Orders CRUD/list | Y | Y | Y | R scope | SU scope | BU scope | scope = ownership-based |
| Order change-status | Y | Y | Y | R scope | N | N | Return requires reason |
| Order confirm-return | Y | Y | Y | N | SU scope | N | |
| Rider/store reasons CRUD | Y | Y | Y | N | N | N | |
| Requests CRUD | Y | Y | Y | N | SU scope | N | SU create for own store |
| Requests accept | N | N | N | Self | N | N | Rider-only |
| Trips CRUD | Y | Y | Y | R scope | SU read | BU read | |
| Trips end/reassign | Y | Y | Y | R scope | N | N | |
| Invoices CRUD | Y | Y | Y | N | SU scope | BU scope | |
| Invoice calculate/submit/export | Y | Y | Y | N | SU scope | BU scope | |
| Reports (rider/store/availability) | Y | Y | Y | N | N | N | role + report permission flags |
| Report export jobs (`/reports/jobs/*`) | Y | Y | Y | N | N | N | create/status checks follow report scope policy |
| Audit logs read/export | Y | Y | N | N | N | N | Sensitive fields redacted; operators scoped by policy |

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

## 5. Permission Claims Recommendation

JWT claims:
- `sub` (user id)
- `role`
- `hubIds` (for HM if multiple hubs)
- `storeIds` (for SU)
- `brandId` (for BU)
- optional `permissions[]` for fine-grained actions
