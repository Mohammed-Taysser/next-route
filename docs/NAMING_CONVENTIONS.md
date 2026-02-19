# Naming Conventions

## 1. Purpose

Define naming rules for the Node rewrite to avoid mixed styles across APIs, events, and docs.

## 2. Contract Rule (Required)

Use `camelCase` for all application-level naming:
1. REST request/response JSON fields
2. Query params and path param names in OpenAPI
3. Socket and queue payload fields
4. Serializer DTO fields
5. Database table names and column names
6. TypeScript function names, method names, and variables

Examples:
- `mobileNo` (not `mobile_no`)
- `orderId` (not `order_id`)
- `pageSize` (not `page_size`)
- `onTheWay` (not `on_the_way`)
- `createdAt` (not `created_at`)
- `priceList` (not `price_list`)

## 3. Allowed Exceptions

Keep conventional naming for:
1. Environment variables (`UPPER_SNAKE_CASE`).
2. Prometheus metric names (`snake_case`) to follow ecosystem standards.
3. SQL/DB vendor built-in functions and keywords (for example `ST_DWithin`, `NOW`, `FOR UPDATE`).

Do not introduce new snake_case tables or columns.

## 4. Migration Rule

During parity implementation:
1. Preserve legacy endpoint paths if required.
2. Normalize existing schema naming to camelCase in migrations.
3. Reject mixed-case payloads in strict mode once clients are aligned.
