# API Versioning Strategy

## 1. Versioning Scheme

Hybrid strategy:

1. Path versioning: `/api/v1/...`
2. Header versioning: `X-API-Version: v1`

Current active major version:

- `v1`

## 2. Request Version Resolution

Version is resolved in this order:

1. `X-API-Version` request header (when present)
2. path segment version (`/api/v1`)

Rules:

1. If header is present, it must match supported versions.
2. If both header and path are present, they must match.
3. Mismatch returns deterministic error (`API_VERSION_MISMATCH`).
4. Unsupported header version returns `API_VERSION_UNSUPPORTED`.
5. Optional strict mode may require header for all API requests.

## 3. Response Header Conventions

Required response headers:

1. `X-API-Version: v1`
2. `X-Request-Id: <uuid>`
3. `X-Backend-Build-Sha: <short-git-sha>` when build metadata is configured

Deprecation headers (when applicable):

1. `Deprecation: true`
2. `Sunset: <RFC 1123 date>`

Operational note:

1. For incident triage and rollback targeting, always capture `X-Request-Id` + `X-Backend-Build-Sha` from failing responses.

## 4. Compatibility Rules

1. Breaking changes require a new major version (`v2`).
2. Non-breaking additions stay in same major version.
3. Response shapes in a major version must remain backward compatible.
4. Deprecation must be announced before version removal.

## 5. Migration Policy

1. New version starts with mirrored critical endpoints.
2. Run dual-version contract tests during transition.
3. Keep header support in both versions during migration window.
4. Disable old version only after client parity sign-off.

## 6. OpenAPI Policy

1. Keep separate specs per major version:
   - `docs/OPENAPI.yaml` (pinned to `v1` for current implementation).

2. Do not mix incompatible schemas for two versions in one path.
3. Keep `X-API-Version` header parameter documented for all HTTP APIs.
