# Reporting System

## 1. Purpose

Define the reporting subsystem contract for the Node API:

1. operational report queries with consistent filters
2. synchronous and asynchronous exports (`json|csv|xlsx`)
3. repeatable report snapshots and job lifecycle
4. strict RBAC and auditability for reporting actions

Reference specification:

- `docs/operations/SCRIPTS_ARCHIVE.md#2-mapping`

## 2. Scope

In scope:

1. rider performance report
2. store performance report
3. rider availability report
4. export job creation and status tracking
5. localized report labels (`en`, `ar`) where applicable

Out of scope:

1. BI/warehouse ETL pipelines
2. UI dashboard rendering rules
3. report scheduling outside queue job contract

## 3. Endpoints

Online report query:

1. `GET /api/v1/riders-report/`
2. `GET /api/v1/stores-report/`
3. `GET /api/v1/riders-availability-report/`

Direct export:

1. `GET /api/v1/riders-report/export?format=json|csv|xlsx`
2. `GET /api/v1/stores-report/export?format=json|csv|xlsx`
3. `GET /api/v1/riders-availability-report/export?format=json|csv|xlsx`

Async export jobs:

1. `POST /api/v1/reports/jobs/`
2. `GET /api/v1/reports/jobs/{reportJobId}/`

## 4. Filter Contract

Common filters:

1. `fromDate`, `toDate` (UTC date range)
2. `hubId`
3. `storeId` (where applicable)
4. `riderId` (where applicable)
5. `page`, `pageSize`, optional `simple=true`

Rules:

1. `fromDate <= toDate`.
2. date range cannot exceed configured maximum.
3. unsupported filters must fail validation (do not ignore silently).

## 5. Core Rules

1. report calculations must use deterministic aggregation logic.
2. all exports must preserve stable column order.
3. export jobs are immutable status transitions (`queued -> processing -> ready|failed`).
4. generated export files must have bounded retention TTL.
5. report endpoints must enforce role and object scope checks.

## 6. Data Model

1. `reportExportJob`
   - `id` (uuid)
   - `reportType` (`riders|stores|ridersAvailability`)
   - `format` (`json|csv|xlsx`)
   - `status` (`queued|processing|ready|failed|expired`)
   - `filters` (json)
   - `requestedByUserId`
   - `filePath` (nullable)
   - `errorCode` (nullable)
   - `createdAt`, `updatedAt`, `expiresAt`

## 7. Error Codes

1. `REPORT_WINDOW_INVALID`
2. `REPORT_RANGE_TOO_LARGE`
3. `REPORT_TYPE_UNSUPPORTED`
4. `REPORT_JOB_NOT_FOUND`
5. `REPORT_JOB_NOT_READY`
6. `REPORT_JOB_FAILED`
7. `REPORT_QUERY_TIMEOUT`

## 8. Queue and Event Integration

Queue jobs:

1. `report-export`

Optional events:

1. `report.export.ready`
2. `report.export.failed`

## 9. Audit Requirements

Must audit:

1. report query with privileged scopes
2. export request creation
3. export job completion/failure
4. file download access for generated exports

## 10. Required Configuration

1. `REPORTS_ENABLED`
2. `REPORTS_DEFAULT_WINDOW_DAYS`
3. `REPORTS_MAX_WINDOW_DAYS`
4. `REPORTS_ASYNC_EXPORT_ENABLED`
5. `REPORTS_EXPORT_QUEUE_CONCURRENCY`
6. `REPORTS_JOB_RETENTION_HOURS`
7. `EXPORT_MAX_ROWS`

## 11. Test Checklist

1. same filters always produce stable aggregates.
2. invalid date windows fail with deterministic error codes.
3. role scope restrictions are enforced for all report endpoints.
4. export file type and headers match requested format.
5. async report job status transitions are valid and idempotent.
6. expired/failed jobs return deterministic status codes.

## 12. Date filter normalization

1. Build one shared date-range filter utility used by all report queries.
2. Normalize `fromDate` to start-of-day UTC and `toDate` to end-of-day UTC.
3. Apply identical normalized filters to both `data` and `count` queries.
4. Reject invalid/partial ranges with deterministic validation errors.

## 13. Export Formats and Limits

Supported formats:

1. `json`
2. `csv`
3. `xlsx`

Request contract:

1. direct export endpoints use `?format=json|csv|xlsx`
2. async export jobs use body field `format`

Content types:

1. `json`: `application/json`
2. `csv`: `text/csv; charset=utf-8`
3. `xlsx`: `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`

File naming:

1. `<report_or_resource>_<yyyy-mm-dd>.<ext>`

Examples:

1. `riders_report_2026-02-19.csv`
2. `stores_report_2026-02-19.xlsx`

Error handling:

1. unsupported format -> `400` with `UNSUPPORTED_EXPORT_FORMAT`
2. export over row limit -> `422` with `EXPORT_LIMIT_EXCEEDED`

Implementation notes:

1. CSV export must flatten nested structures with stable column order.
2. XLSX export should preserve typed columns and header names.
3. huge binary fields must be represented as URLs/refs, not embedded payloads.
