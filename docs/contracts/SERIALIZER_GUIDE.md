# Serializer Guide (Node + TypeScript)

## 1. Purpose

Define a consistent way to build request/response serializers for the Node API.

Use this guide for all modules: users, hubs, stores, prices, orders, requests, trips, invoices, reports, loyalty, feedback.

Related docs:

1. `docs/domain/STATE_MACHINES.md`
2. `docs/reference/ERROR_CATALOG.md`
3. `docs/OPENAPI.yaml`

## 2. Serializer rules

1. Never return raw ORM records directly from controllers.
2. Use request validators for input (`zod`).
3. Use serializer functions for output shape (single source of truth).
4. Keep API field names stable, even if DB columns change.
5. Convert internal null/undefined carefully and consistently.
6. Format dates in ISO string format.
7. Hide internal fields (`passwordHash`, internal flags, lock keys).

### 2.1 BigInt response rule (mandatory)

Database `BigInt` fields are not JSON-serializable by default in Node/Express.

Runtime policy:

1. All `bigint` response values are converted to string by global Express JSON replacer.
2. API consumers must treat identifier fields as string-safe values.
3. Serializers should not cast IDs to JS `number` (avoid precision loss).

Failure signature when this rule is missing:

- `TypeError: Do not know how to serialize a BigInt`

### 2.2 List vs Detail response profile (mandatory)

Use two response profiles per resource:

1. `list` endpoints: minimal fields for table/index usage.
2. `getById` and mutation endpoints (`create`, `update`, `delete`): informative detail payload.

Rules:

1. List payload should avoid deep relation nesting and heavy objects.
2. Detail payload can include related non-sensitive fields required by UI details/audit views.
3. Never include sensitive fields (for example password hash) in either profile.
4. Keep list/detail shapes stable and documented in OpenAPI.

## 3. Suggested folder structure

```text
src/
  modules/
    orders/
      orders.controller.ts
      orders.service.ts
      serializers/
        order.request.ts
        order.response.ts
        order.mapper.ts
```

## 4. Request serializer pattern (validation)

Use Zod to validate and normalize request payloads.

```ts
// src/modules/orders/serializers/order.request.ts
import { z } from 'zod';

export const changeOrderStatusSchema = z.object({
  status: z.enum(['pending', 'picked', 'onTheWay', 'delivered', 'returned']),
  reason: z.number().int().positive().optional(),
});

export type ChangeOrderStatusInput = z.infer<typeof changeOrderStatusSchema>;
```

### 4.1 Central validation middleware contract

Use one shared middleware that validates `body`, `query`, and `params` together.

Rules:

1. parse with async-safe schema execution
2. return normalized field errors in stable structure
3. include full field path (`body.status`, `query.pageSize`, `params.orderId`)
4. do not run controller/service logic on validation failure

Recommended validation error shape:

```json
{
  "error": "Validation failed",
  "code": "VALIDATION_ERROR",
  "details": [{ "field": "body.status", "message": "Invalid enum value" }]
}
```

### 4.2 `mobileNo` validation (required)

Use one shared validator for all `mobileNo` fields (rider/store-user/customer where applicable).

Rules:

1. Trim whitespace.
2. Remove formatting characters (`space`, `-`, `(`, `)`).
3. Enforce E.164 format after normalization.
4. Store normalized value only.

```ts
import { z } from 'zod';

export const MOBILE_NO_E164_REGEX = /^\+[1-9]\d{7,14}$/;

export const mobileNoSchema = z
  .string()
  .trim()
  .transform((v) => v.replace(/[\s\-()]/g, ''))
  .refine((v) => MOBILE_NO_E164_REGEX.test(v), {
    message: 'INVALID_MOBILE_NO',
  });
```

Example valid values:

- `+201001234567`
- `+15551234567`

### 4.3 Numeric guardrails (required)

For numeric payload/query values used in business math:

1. reject `NaN`, `Infinity`, and `-Infinity`
2. enforce configured min/max bounds per field
3. reject unsafe integer values for ids/counts
4. validate domain-specific math guards (for example divide-by-zero style operations)

Recommended finite-number helper:

```ts
import { z } from 'zod';

export const finiteNumberSchema = z.coerce
  .number()
  .refine((value) => Number.isFinite(value), { message: 'NUMERIC_VALUE_NOT_FINITE' });
```

## 5. Response serializer pattern (output mapping)

```ts
// src/modules/orders/serializers/order.response.ts
export type OrderResponse = {
  id: number;
  orderNo: string;
  status: 'pending' | 'picked' | 'onTheWay' | 'delivered' | 'returned';
  customerName: string | null;
  customerMobileNo: string | null;
  customerAddress: string | null;
  totalAmount: string;
  deliveryFees: string | null;
  commissionFees: string | null;
  zone: number;
  store: number;
  rider: number | null;
  hasLogs: boolean;
  hasRoute: boolean;
  isOrderReturnConfirmed: boolean;
  createdAt: string;
  deliveredAt: string | null;
};
```

```ts
// src/modules/orders/serializers/order.mapper.ts
import type { Order } from '@prisma/client';
import type { OrderResponse } from './order.response';

export function serializeOrder(order: Order): OrderResponse {
  return {
    id: order.id,
    orderNo: order.orderNo,
    status: order.status as OrderResponse['status'],
    customerName: order.customerName,
    customerMobileNo: order.customerMobileNo,
    customerAddress: order.customerAddress,
    totalAmount: order.totalAmount.toString(),
    deliveryFees: order.deliveryFees?.toString() ?? null,
    commissionFees: order.commissionFees?.toString() ?? null,
    zone: order.zoneId,
    store: order.storeId,
    rider: order.riderId,
    hasLogs: order.hasLogs,
    hasRoute: order.hasRoute,
    isOrderReturnConfirmed: order.isOrderReturnConfirmed,
    createdAt: order.createdAt.toISOString(),
    deliveredAt: order.deliveredAt?.toISOString() ?? null,
  };
}

export function serializeOrderList(items: Order[]): OrderResponse[] {
  return items.map(serializeOrder);
}
```

## 6. Pagination serializer pattern

```ts
export type PaginatedResponse<T> = {
  count: number;
  pageSize: number;
  currentPage: number;
  results: T[];
};

export function serializePaginated<T>(
  count: number,
  pageSize: number,
  currentPage: number,
  results: T[]
): PaginatedResponse<T> {
  return { count, pageSize: pageSize, currentPage: currentPage, results };
}
```

### 6.1 Pagination metadata rules

1. use one shared pagination contract across list endpoints
2. include both cursor context and counts needed by UI pagination
3. for page-based APIs, keep `count`, `pageSize`, `currentPage` stable
4. if `offset`/`limit` style is used internally, map it back to public page-based shape in serializers

## 7. Relation and detail serializers

Use flags/options for detail views instead of duplicating logic.

```ts
type SerializeOrderOptions = {
  includeNames?: boolean;
  zoneName?: string | null;
  storeName?: string | null;
  riderName?: string | null;
};
```

Use separate functions:

- `serializeOrder()` for list/basic views
- `serializeOrderDetail()` for detail view with relations

## 8. File and upload field handling

For local uploads:

- store only relative file path in DB
- serializer returns URL-safe path field (example `receiptUrl`)

```ts
function toPublicFileUrl(path: string | null): string | null {
  if (!path) return null;
  return `/media/${path}`;
}
```

## 9. Error serializer pattern

```ts
export type ApiError = {
  error: string;
  details?: unknown;
};

export function serializeError(error: string, details?: unknown): ApiError {
  return details ? { error, details } : { error };
}
```

## 10. Serializer checklist

Before merging a new serializer:

1. Input schema exists and is used in controller.
2. Output mapper exists and is used in response.
3. Dates and decimals are formatted consistently.
4. Internal fields are not leaked.
5. List and detail responses are both covered.
6. Pagination wrapper shape is consistent.
7. Unit tests cover mapper behavior and edge cases.

## 11. Response helper conventions

1. Keep one shared success/pagination envelope helper to avoid response shape drift across modules.
2. Ensure helper output stays aligned with OpenAPI and `docs/reference/ERROR_CATALOG.md`.
3. For large export payloads, prefer async export jobs and streamed writers instead of in-memory full-array serialization.

## 12. Nested resource serialization pattern

When endpoint ownership depends on a parent resource, keep nested route conventions:

1. parent-scoped list example: `/events/{eventId}/reviews`
2. serializer must include parent id linkage (`eventId`, `orderId`, `tripId`) where relevant
3. controller must validate parent existence before child query/create
4. uniqueness policies should be enforced at DB level for parent-child pairs (for example one row per `(orderId, userId)` when required)

## 13. Complex Query Parsing Contract

Use one shared query parser before service access for list/report/export endpoints.

Normalization rules:

1. parse integers safely (`page`, `pageSize`, `limit`) with min/max bounds
2. parse booleans from strict values only (`true|false`)
3. parse date windows as UTC-safe values with `fromDate <= toDate`
4. normalize list filters from both repeated query keys and comma-delimited values
5. enforce sortable fields allowlist; reject unknown sort fields
6. reject unknown query keys for strict/admin endpoints

Suggested normalized output shape:

```ts
type ParsedListQuery = {
  page: number;
  pageSize: number;
  simple: boolean;
  filters: Record<string, string | number | boolean | Array<string | number>>;
  sort: Array<{ field: string; direction: 'asc' | 'desc' }>;
};
```

Error behavior:

1. unsupported query key: `QUERY_PARAM_UNSUPPORTED`
2. unsupported sort field: `QUERY_SORT_NOT_ALLOWED`
3. filter fan-out too large or parser complexity breach: `QUERY_FILTER_TOO_COMPLEX`

### 13.1 CSV enum-list parser utility

For enum-list filters in query strings, support deterministic CSV parsing:

1. input: `status=pending,accepted,expired`
2. output: `["pending", "accepted", "expired"]`
3. reject unknown enum members with deterministic validation error

Rules:

1. trim each CSV element
2. ignore empty entries after trimming
3. preserve client order after normalization
4. apply same parser for repeated-key and CSV forms so behavior is consistent

Recommended error code:

1. `QUERY_ENUM_LIST_INVALID`
