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

1. optional locale override header (`X-Locale` or configured alias)
2. `Accept-Language` header
3. optional query param `lang`
4. authenticated user preference (`communicationLocale`) when request does not override locale
5. default locale (`en`)

Timezone context (for report windows and date-based summaries):

1. optional `X-Timezone` request header (or configured `TIMEZONE_HEADER_NAME`)
2. user profile timezone when available
3. fallback `DEFAULT_TIMEZONE` (`UTC`)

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

Recommended structure (namespace JSON files + one app entry file):

```text
src/
  apps/
    i18n.ts
  locales/
    en/
      common.json
      errors.json
      auth.json
      orders.json
      reports.json
      feedback.json
    ar/
      common.json
      errors.json
      auth.json
      orders.json
      reports.json
      feedback.json
```

`src/apps/i18n.ts` responsibilities:

- parse locale
- load namespace dictionaries
- resolve translation key by namespace
- interpolate variables
- apply fallback (`ar` -> `en`) when key is missing

### 6.1 Notification Template Localization

When notifications include rich text templates (email/sms/socket message bodies), use template files per locale with deterministic fallback:

1. exact locale key (for example `ar-EG`)
2. language fallback (for example `ar`)
3. system default locale (`en`)

Suggested structure:

```text
src/
  locales/
    templates/
      auth/
        verifyEmail.en.hbs
        verifyEmail.ar.hbs
      orders/
        requestOffered.en.hbs
        requestOffered.ar.hbs
```

Rules:

1. Template payload variables must remain language-neutral (`orderId`, `riderName`, `etaMinutes`).
2. Missing template fallback must be logged with locale + template key.
3. Critical notification templates should have parity tests across supported locales.

Namespace guidance:

1. `common.json`: shared labels and generic messages.
2. `errors.json`: business/system error messages keyed by error code.
3. `auth.json`: auth/MFA/session user-facing text.
4. `orders.json`: order/request/trip domain labels.
5. `reports.json`: report column/display labels and duration text.
6. `feedback.json`: feedback category/status labels and moderation text.

## 7. Backend Integration Pattern

1. Add locale resolver middleware.
2. Attach normalized locale to request context.
3. Use `t(namespace, key, vars, locale)` helper in:

- error serializer
- report formatters
- notification/socket payloads that include user-facing text
- notification template resolver with locale fallback chain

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
