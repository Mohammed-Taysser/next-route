# Localization and I18N Strategy

## 1. Scope

Localization applies to:
- API message strings (errors/success text)
- report formatted fields (for example duration text)
- enum display labels returned for UI use
- exported report column labels (when localized exports are required)
- feedback category/status display labels for customer and operator surfaces

## 2. Supported Locales

- `en` (default)
- `ar`

Fallback policy:
1. If locale is missing/unsupported, use `en`.
2. Keep machine codes stable regardless of language.

## 3. Request Locale Resolution

Priority:
1. `Accept-Language` header
2. optional query param `lang`
3. default locale (`en`)

Examples:
- `Accept-Language: ar`
- `Accept-Language: en-US,en;q=0.9`

## 4. Response Rules

1. Keep `code` and structural fields language-neutral.
2. Localize human-readable `message`/`error` fields.
3. Localize report display strings such as duration labels.
4. Return ISO dates/times; localization for date display should be frontend concern unless explicitly requested.

## 5. Translation Key Design

Use key-based lookup:
- `errors.request_offer_expired`
- `errors.invalid_state_transition`
- `orders.status.pending`
- `orders.status.delivered`
- `reports.duration.hours_minutes`
- `feedback.category.deliveryDelay`
- `feedback.status.resolved`

Avoid hardcoded user-facing strings in services/controllers.

## 6. Files and Structure

Suggested:

```text
src/i18n/
  en.json
  ar.json
  index.ts
```

`index.ts` responsibilities:
- parse locale
- resolve translation key
- interpolate variables

## 7. Backend Integration Pattern

1. Add locale resolver middleware.
2. Attach normalized locale to request context.
3. Use `t(key, vars, locale)` helper in:
- error serializer
- report formatters
- notification/socket payloads that include user-facing text

## 8. Report-Specific Rules

For rider availability duration:
- `en`: `"2 hours 15 minutes"`
- `ar`: `"2 ساعات 15 دقيقة"`

## 9. Testing Requirements

1. Unit tests for locale parser and fallback.
2. Snapshot tests for localized error payloads.
3. Report formatting tests for both `en` and `ar`.
4. API tests with `Accept-Language: ar` for key endpoints.

## 10. Non-Goals

- Localizing internal logs/metrics.
- Translating DB stored enum values.
