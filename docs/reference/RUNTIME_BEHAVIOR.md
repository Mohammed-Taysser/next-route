# Runtime Behavior Reference

This document captures runtime conventions implemented in code that affect API behavior.

## 1. Request Context and Correlation

Source: `src/shared/middleware/request-context.middleware.ts`

Rules:

1. Incoming `X-Request-Id` is used when provided; otherwise a UUID is generated.
2. Incoming `X-Correlation-Id` is used when provided; otherwise it defaults to `requestId`.
3. Response always includes:
   - `X-Request-Id`
   - `X-Correlation-Id`
4. Request context is propagated through async execution for logs/services.

## 2. API Version Resolution

Source: `src/shared/middleware/api-version.middleware.ts`

Rules:

1. Version is resolved from header or path:
   - header: configured by `API_VERSION_HEADER_NAME` (default `X-API-Version`)
   - path: `/api/v{n}/...`
2. Header format must match `v{number}`.
3. Header/path mismatch returns `API_VERSION_MISMATCH`.
4. Unsupported version returns `API_VERSION_UNSUPPORTED`.
5. Response includes:
   - `X-API-Version`
   - `X-Backend-Build-Sha` when available

## 3. BigInt JSON Serialization

Source: `src/app.ts`

Behavior:

1. Express global JSON replacer converts all `bigint` values to `string`.
2. This prevents runtime failure:
   - `TypeError: Do not know how to serialize a BigInt`
3. Applies to all `res.json(...)` paths:
   - success responses
   - paginated responses
   - error responses

Contract implication:

1. IDs originating as DB `BigInt` are serialized as JSON strings.
2. Client contracts must treat these values as string-safe identifiers.

## 4. Response Envelope Contract

Source: `src/shared/services/response.service.ts`

Success envelope:

```json
{
  "success": true,
  "message": "string",
  "data": {}
}
```

Paginated envelope:

```json
{
  "success": true,
  "message": "string",
  "data": {
    "data": [],
    "metadata": {
      "total": 100,
      "page": 1,
      "limit": 10,
      "totalPages": 10,
      "hasNext": true,
      "hasPrev": false
    }
  }
}
```

## 5. Text Search Matching Mode

Source: module `*.utils.ts` where filters are built for Prisma `contains`.

Behavior:

1. Text `contains` searches use `mode: 'insensitive'`.
2. Applies to common searchable fields such as:
   - `name`
   - `email`
   - `phone`
   - `invoiceNumber`
   - `orderNumber`

## 6. `isActive` Query Defaults

Source: DTO query schemas in modules.

Behavior:

1. For resources that include `isActive`, list queries default to `isActive=true` unless client explicitly sets another value.
2. Operational effect: inactive records are excluded from list endpoints by default.

## 7. Error Mapping Behavior

Source:

- `src/shared/middleware/error-handler.middleware.ts`
- `src/shared/http/prisma-error-mapper.ts`

Behavior:

1. Domain `ApiError` returns deterministic `code`, `details`, and `requestId`.
2. Prisma constraint errors are mapped to business-friendly API errors.
3. Unhandled exceptions return:
   - code: `INTERNAL_ERROR`
   - HTTP 500
   - `requestId` for log correlation.
