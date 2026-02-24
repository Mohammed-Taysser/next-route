# Delete Constraint Validation

This document explains how pre-delete dependency checks work and what is currently covered per entity.

## Purpose

Before deleting certain entities, services run dependency checks and block deletion when dependent records exist.

This avoids opaque DB errors and returns a clear business error:

- code: `RESOURCE_IN_USE`
- HTTP status: `409`

## Core Service

Source: `src/shared/services/delete-constraint-validation.service.ts`

Method contract:

```ts
throwIfInUse(entity: string, id: bigint, dependencies: Array<{ name: string; count: number }>)
```

Behavior:

1. Filter dependencies with `count > 0`.
2. If none exist: allow delete.
3. If any exist: throw `ApiError` with:
   - `code: RESOURCE_IN_USE`
   - message like: `Store is in use by: orders (4), pricingLists (1)`
   - details:
     - `entity`
     - `id` (string)
     - active dependency list

## Dependency Depth Model

- `Depth 1`: direct dependency count by FK or direct relation filter.
  Example: `prisma.order.count({ where: { storeId } })`
- `Depth 2`: dependency count via nested relation condition (`some` path).
  Example: `prisma.brandUser.count({ where: { stores: { some: { id: storeId } } } })`

## Coverage Matrix (Pre-Delete Checks)

| Entity | Validator Method | Dependencies Checked | Depth |
| --- | --- | --- | --- |
| `City` | `validateCityCanDelete` | `zones` | 1 |
| `Zone` | `validateZoneCanDelete` | `hubs`, `stores`, `orders`, `hubServedZones`, `pricingTemplateZones`, `pricingListZones` | 1 |
| `Hub` | `validateHubCanDelete` | `stores`, `riders`, `pricingTemplates`, `servedZones` | 1 |
| `Hub` | `validateHubCanDelete` | `hubManagers` via `hubs.some.id` | 2 |
| `Brand` | `validateBrandCanDelete` | `stores`, `brandUsers` | 1 |
| `Store` | `validateStoreCanDelete` | `orders`, `pricingLists`, `storeUsers` | 1 |
| `Store` | `validateStoreCanDelete` | `brandUsers` via `stores.some.id` | 2 |
| `Customer` | `validateCustomerCanDelete` | `orders` | 1 |
| `Invoice` | `validateInvoiceCanDelete` | `orders` | 1 |
| `Invoice` | `validateInvoiceCanDelete` | `stores` via `invoices.some.id` | 2 |
| `DispatchRequest` | `validateDispatchRequestCanDelete` | `orders` | 1 |
| `Trip` | `validateTripCanDelete` | `orders`, `riders`, `tripLocations` | 1 |
| `PricingTemplate` | `validatePricingTemplateCanDelete` | `pricingLists`, `zones` | 1 |
| `PricingList` | `validatePricingListCanDelete` | `zones` | 1 |
| `Rider` | `validateRiderCanDelete` | `riderShifts` | 1 |
| `RiderShift` | `validateRiderShiftCanDelete` | `riderShiftOvertimes`, `riderShiftBreaks` | 1 |

## Entities Without Dedicated Pre-Delete Validator

The following deletes currently do not call a `validate*CanDelete` method:

- `Operator`
- `HubManager`
- `StoreUser`
- `BrandUser`
- `Order`
- `RiderShiftOvertime`
- `RiderShiftBreak`
- `RiderExceptionReason`
- `StoreExceptionReason`

For these, behavior depends on:

1. Existing relation graph (may be safe if no child dependencies).
2. DB constraints.
3. Prisma error mapping fallback in `src/shared/http/prisma-error-mapper.ts` (`P2003`/`P2014` -> `RESOURCE_IN_USE`).

## Operational Notes

- Pre-delete checks improve business-level error clarity but are not a substitute for DB constraints.
- Race conditions are still possible between check and delete; DB constraints remain the final guard.
- Keep this matrix updated whenever new relations or delete flows are added.

## Related Reference

For dynamic dependency graph and depth discovery from PostgreSQL metadata, see:

- `docs/reference/FK_DEPENDENCY_DISCOVERY.md`
