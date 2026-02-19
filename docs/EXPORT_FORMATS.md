# Export Formats

## 1. Supported Formats

- `json`
- `csv`
- `xlsx`

Default format:
- `json` for API responses
- export endpoints can default to `xlsx` if omitted, but this must be consistent per endpoint

## 2. API Contract

Use query parameter:
- `format=json|csv|xlsx`

Example:
- `GET /api/v1/riders-report/export?format=csv`

## 3. Content Types

- `json`: `application/json`
- `csv`: `text/csv; charset=utf-8`
- `xlsx`: `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`

## 4. File Naming Convention

`<report_or_resource>_<yyyy-mm-dd>.<ext>`

Examples:
- `riders_report_2026-02-19.csv`
- `stores_report_2026-02-19.xlsx`

## 5. Error Handling

- Unsupported format -> `400` with code `UNSUPPORTED_EXPORT_FORMAT`
- Export over limit -> `422` with code `EXPORT_LIMIT_EXCEEDED`

## 6. Endpoint Coverage

Should support format selection:
- `GET /api/v1/riders-report/export`
- `GET /api/v1/stores-report/export`
- `GET /api/v1/riders-availability-report/export`
- `GET /api/v1/invoices/{id}/export-invoice-orders`
- `POST /api/v1/reports/jobs` (async export request body `format`)

## 7. Implementation Notes

1. JSON export:
- return raw array/object payload

2. CSV export:
- flatten nested structures
- include stable column order

3. XLSX export:
- preserve typed columns and header names
- do not embed huge binary fields directly (use URLs where needed)
