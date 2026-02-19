# Postman Collection Generation

## 1. Purpose

Generate a Postman collection from the OpenAPI contract so collection updates stay in sync with API docs.

## 2. Contract Source

Current status:
1. no generation script is committed in this repo
2. generation remains docs-driven using `docs/OPENAPI.yaml`

Input:
- `docs/OPENAPI.yaml` (default)

Output:
- `Trust Delivery.generated.postman_collection.json` (default)

Reference index:
- `docs/SCRIPTS_ARCHIVE.md#2-mapping`

## 3. Generation Options (When Needed)

Option A: Postman UI import
1. import `docs/OPENAPI.yaml` in Postman
2. export collection as JSON
3. save as `Trust Delivery.generated.postman_collection.json`

Option B: OpenAPI-to-Postman CLI (ad-hoc, not committed as project script)
1. use any supported converter tool against `docs/OPENAPI.yaml`
2. output collection JSON with stable name/version metadata

## 4. Notes

1. Endpoints are parsed from the `paths:` block in OpenAPI.
2. Requests are grouped by the first OpenAPI tag.
3. `X-API-Version`, `Accept-Language`, and `Content-Type` headers are pre-added.
4. Endpoints with `security: []` in OpenAPI are marked `noauth`; others inherit bearer auth.
