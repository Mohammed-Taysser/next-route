# Serializer Guide (Node + TypeScript)

## 1. Purpose

Define a consistent way to build request/response serializers for the Node API.

Use this guide for all modules: users, hubs, stores, prices, orders, requests, trips, invoices, reports, loyalty, feedback.

## 2. Serializer rules

1. Never return raw ORM records directly from controllers.
2. Use request validators for input (`zod`).
3. Use serializer functions for output shape (single source of truth).
4. Keep API field names stable, even if DB columns change.
5. Convert internal null/undefined carefully and consistently.
6. Format dates in ISO string format.
7. Hide internal fields (`passwordHash`, internal flags, lock keys).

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
import { z } from "zod";

export const changeOrderStatusSchema = z.object({
  status: z.enum(["pending", "picked", "onTheWay", "delivered", "returned"]),
  reason: z.number().int().positive().optional(),
});

export type ChangeOrderStatusInput = z.infer<typeof changeOrderStatusSchema>;
```

### 4.1 `mobileNo` validation (required)

Use one shared validator for all `mobileNo` fields (rider/store-user/customer where applicable).

Rules:
1. Trim whitespace.
2. Remove formatting characters (`space`, `-`, `(`, `)`).
3. Enforce E.164 format after normalization.
4. Store normalized value only.

```ts
import { z } from "zod";

export const MOBILE_NO_E164_REGEX = /^\+[1-9]\d{7,14}$/;

export const mobileNoSchema = z
  .string()
  .trim()
  .transform((v) => v.replace(/[\s\-()]/g, ""))
  .refine((v) => MOBILE_NO_E164_REGEX.test(v), {
    message: "INVALID_MOBILE_NO",
  });
```

Example valid values:
- `+201001234567`
- `+15551234567`

## 5. Response serializer pattern (output mapping)

```ts
// src/modules/orders/serializers/order.response.ts
export type OrderResponse = {
  id: number;
  orderNo: string;
  status: "pending" | "picked" | "onTheWay" | "delivered" | "returned";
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
import type { Order } from "@prisma/client";
import type { OrderResponse } from "./order.response";

export function serializeOrder(order: Order): OrderResponse {
  return {
    id: order.id,
    orderNo: order.orderNo,
    status: order.status as OrderResponse["status"],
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
  results: T[],
): PaginatedResponse<T> {
  return { count, pageSize: pageSize, currentPage: currentPage, results };
}
```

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
