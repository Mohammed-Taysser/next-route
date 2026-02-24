# Error Codes and Business Meanings

Source of truth: `src/shared/http/error-codes.constant.ts`.

This reference adds business meaning for each code so API, worker, and frontend behavior stays consistent.

## Common

| key             | code               | description                                                                            | defaultHttpStatus | clientAction                                              |
| --------------- | ------------------ | -------------------------------------------------------------------------------------- | ----------------- | --------------------------------------------------------- |
| validationError | `VALIDATION_ERROR` | Request payload/query/params failed schema or business-shape validation.               | 400               | Fix request fields and retry.                             |
| unauthorized    | `UNAUTHORIZED`     | Caller is not authenticated or token is missing/invalid for protected endpoint.        | 401               | Re-authenticate (refresh/login) and retry.                |
| forbidden       | `FORBIDDEN`        | Caller is authenticated but lacks permission for the attempted action.                 | 403               | Do not retry; request required permission/support action. |
| notFound        | `NOT_FOUND`        | Generic fallback when route/resource is not found and no domain-specific code applies. | 404               | Verify identifier/state and refresh local data.           |
| resourceInUse   | `RESOURCE_IN_USE`  | Resource is referenced by dependent records and cannot be deleted/changed safely.      | 409               | Remove dependent links/records first, then retry.         |
| internalError   | `INTERNAL_ERROR`   | Unexpected server failure; client should retry only when appropriate.                  | 500               | Retry with backoff; escalate if persistent.               |

## API Versioning

| key           | code                         | description                                                             | defaultHttpStatus | clientAction                                  |
| ------------- | ---------------------------- | ----------------------------------------------------------------------- | ----------------- | --------------------------------------------- |
| unsupported   | `API_VERSION_UNSUPPORTED`    | Requested API version is not in supported versions list.                | 400               | Send a valid supported API version and retry. |
| required      | `API_VERSION_REQUIRED`       | Version header is mandatory for this route/policy and was not provided. | 400               | Send a valid supported API version and retry. |
| mismatch      | `API_VERSION_MISMATCH`       | Header version and routed path version conflict.                        | 400               | Send a valid supported API version and retry. |
| headerInvalid | `API_VERSION_HEADER_INVALID` | Version header format is malformed or cannot be parsed.                 | 400               | Send a valid supported API version and retry. |

## Authentication and Sessions

| key                           | code                               | description                                                            | defaultHttpStatus | clientAction                                              |
| ----------------------------- | ---------------------------------- | ---------------------------------------------------------------------- | ----------------- | --------------------------------------------------------- |
| invalidCredentials            | `INVALID_CREDENTIALS`              | Login identity/password pair is invalid.                               | 400               | Check login credentials and retry.                        |
| tokenInvalid                  | `TOKEN_INVALID`                    | Access/refresh token signature or structure is invalid.                | 401               | Re-authenticate (refresh/login) and retry.                |
| tokenExpired                  | `TOKEN_EXPIRED`                    | Token is valid structurally but expired by policy.                     | 401               | Re-authenticate (refresh/login) and retry.                |
| authSessionNotFound           | `AUTH_SESSION_NOT_FOUND`           | Requested device/session record does not exist.                        | 404               | Verify identifier/state and refresh local data.           |
| authSessionAlreadyRevoked     | `AUTH_SESSION_ALREADY_REVOKED`     | Session is already revoked; repeated revoke is not allowed.            | 409               | Treat as already completed; refresh sessions list.        |
| authSessionRevokeForbidden    | `AUTH_SESSION_REVOKE_FORBIDDEN`    | Caller is not allowed to revoke that session/device.                   | 403               | Do not retry; request required permission/support action. |
| authSessionLimitExceeded      | `AUTH_SESSION_LIMIT_EXCEEDED`      | Max allowed concurrent user sessions/devices exceeded.                 | 429               | Revoke old sessions or wait, then retry.                  |
| switchUserForbidden           | `SWITCH_USER_FORBIDDEN`            | Caller role/policy cannot perform switch-user action.                  | 403               | Do not retry; request required permission/support action. |
| switchUserTargetNotFound      | `SWITCH_USER_TARGET_NOT_FOUND`     | Target account for switch-user does not exist.                         | 404               | Verify identifier/state and refresh local data.           |
| switchUserReasonRequired      | `SWITCH_USER_REASON_REQUIRED`      | Audit reason is mandatory for switch-user but not supplied.            | 400               | Provide switch-user reason and retry.                     |
| mfaRequired                   | `MFA_REQUIRED`                     | Primary login succeeded but secondary factor verification is required. | 401               | Complete MFA challenge before proceeding.                 |
| resetTokenNotFound            | `RESET_TOKEN_NOT_FOUND`            | Password reset token record not found.                                 | 404               | Verify identifier/state and refresh local data.           |
| resetTokenExpired             | `RESET_TOKEN_EXPIRED`              | Password reset token exists but is expired.                            | 410               | Request a new token/code and retry.                       |
| resetTokenInvalid             | `RESET_TOKEN_INVALID`              | Password reset token format/signature is invalid.                      | 400               | Provide valid token/input and retry.                      |
| emailVerificationTokenExpired | `EMAIL_VERIFICATION_TOKEN_EXPIRED` | Email verification token is expired.                                   | 410               | Request a new token/code and retry.                       |
| emailVerificationTokenInvalid | `EMAIL_VERIFICATION_TOKEN_INVALID` | Email verification token is invalid or tampered.                       | 400               | Provide valid token/input and retry.                      |
| emailAlreadyVerified          | `EMAIL_ALREADY_VERIFIED`           | Verification attempted for account already marked verified.            | 409               | Treat as already done; avoid duplicate action.            |

### Auth backward-compatible aliases

| key           | code              | description                             | defaultHttpStatus | clientAction                                              |
| ------------- | ----------------- | --------------------------------------- | ----------------- | --------------------------------------------------------- |
| userNotFound  | `USER_NOT_FOUND`  | Legacy alias mapped to `user.notFound`. | 404               | Verify identifier/state and refresh local data.           |
| userNotActive | `USER_NOT_ACTIVE` | Legacy alias mapped to `user.inactive`. | 403               | Use an active resource/account or reactivate first.       |
| userBlocked   | `USER_BLOCKED`    | Legacy alias mapped to `user.blocked`.  | 403               | Do not retry; request required permission/support action. |

## User

| key                | code                        | description                                          | defaultHttpStatus | clientAction                                              |
| ------------------ | --------------------------- | ---------------------------------------------------- | ----------------- | --------------------------------------------------------- |
| notFound           | `USER_NOT_FOUND`            | User record does not exist for requested identifier. | 404               | Verify identifier/state and refresh local data.           |
| inactive           | `USER_NOT_ACTIVE`           | User exists but is deactivated and cannot proceed.   | 403               | Use an active resource/account or reactivate first.       |
| blocked            | `USER_BLOCKED`              | User is blocked by policy/risk controls.             | 403               | Do not retry; request required permission/support action. |
| emailAlreadyExists | `USER_EMAIL_ALREADY_EXISTS` | A user with this email already exists.               | 400               | Use a different email or update the existing user.        |

## Rider

| key      | code              | description              | defaultHttpStatus | clientAction                                    |
| -------- | ----------------- | ------------------------ | ----------------- | ----------------------------------------------- |
| notFound | `RIDER_NOT_FOUND` | Rider profile not found. | 404               | Verify identifier/state and refresh local data. |

## Hub Managers

| key      | code                    | description                    | defaultHttpStatus | clientAction                                    |
| -------- | ----------------------- | ------------------------------ | ----------------- | ----------------------------------------------- |
| notFound | `HUB_MANAGER_NOT_FOUND` | Hub manager profile not found. | 404               | Verify identifier/state and refresh local data. |

## Operator

| key      | code                 | description                 | defaultHttpStatus | clientAction                                    |
| -------- | -------------------- | --------------------------- | ----------------- | ----------------------------------------------- |
| notFound | `OPERATOR_NOT_FOUND` | Operator profile not found. | 404               | Verify identifier/state and refresh local data. |

## Rider Shifts

| key      | code                    | description                                 | defaultHttpStatus | clientAction                                    |
| -------- | ----------------------- | ------------------------------------------- | ----------------- | ----------------------------------------------- |
| notFound | `RIDER_SHIFT_NOT_FOUND` | Rider shift not found for scope/identifier. | 404               | Verify identifier/state and refresh local data. |
| startedAtAlreadyExists | `RIDER_SHIFT_STARTED_AT_ALREADY_EXISTS` | Another rider shift already uses this exact `startedAt` value. | 409 | Use a different shift start timestamp and retry. |

## Rider Shift Overtime

| key      | code                             | description                       | defaultHttpStatus | clientAction                                    |
| -------- | -------------------------------- | --------------------------------- | ----------------- | ----------------------------------------------- |
| notFound | `RIDER_SHIFT_OVERTIME_NOT_FOUND` | Rider overtime segment not found. | 404               | Verify identifier/state and refresh local data. |

## Rider Shift Breaks

| key      | code                          | description                    | defaultHttpStatus | clientAction                                    |
| -------- | ----------------------------- | ------------------------------ | ----------------- | ----------------------------------------------- |
| notFound | `RIDER_SHIFT_BREAK_NOT_FOUND` | Rider break segment not found. | 404               | Verify identifier/state and refresh local data. |

## Hub

| key      | code            | description                                               | defaultHttpStatus | clientAction                                        |
| -------- | --------------- | --------------------------------------------------------- | ----------------- | --------------------------------------------------- |
| notFound | `HUB_NOT_FOUND` | Hub entity does not exist.                                | 404               | Verify identifier/state and refresh local data.     |
| inactive | `HUB_INACTIVE`  | Hub exists but cannot be used in new assignments/configs. | 400               | Use an active resource/account or reactivate first. |

## Store

| key      | code              | description                                           | defaultHttpStatus | clientAction                                        |
| -------- | ----------------- | ----------------------------------------------------- | ----------------- | --------------------------------------------------- |
| notFound | `STORE_NOT_FOUND` | Store entity does not exist.                          | 404               | Verify identifier/state and refresh local data.     |
| inactive | `STORE_INACTIVE`  | Store exists but is disabled for operational actions. | 400               | Use an active resource/account or reactivate first. |

## Store Users

| key      | code                   | description                           | defaultHttpStatus | clientAction                                    |
| -------- | ---------------------- | ------------------------------------- | ----------------- | ----------------------------------------------- |
| notFound | `STORE_USER_NOT_FOUND` | Store-user mapping/profile not found. | 404               | Verify identifier/state and refresh local data. |

## Brand Users

| key      | code                   | description                           | defaultHttpStatus | clientAction                                    |
| -------- | ---------------------- | ------------------------------------- | ----------------- | ----------------------------------------------- |
| notFound | `BRAND_USER_NOT_FOUND` | Brand-user mapping/profile not found. | 404               | Verify identifier/state and refresh local data. |

## Brand

| key      | code              | description                                              | defaultHttpStatus | clientAction                                        |
| -------- | ----------------- | -------------------------------------------------------- | ----------------- | --------------------------------------------------- |
| notFound | `BRAND_NOT_FOUND` | Brand entity does not exist.                             | 404               | Verify identifier/state and refresh local data.     |
| inactive | `BRAND_INACTIVE`  | Brand exists but is disabled for new related operations. | 400               | Use an active resource/account or reactivate first. |

## Zone

| key      | code             | description                                                 | defaultHttpStatus | clientAction                                        |
| -------- | ---------------- | ----------------------------------------------------------- | ----------------- | --------------------------------------------------- |
| notFound | `ZONE_NOT_FOUND` | Zone entity does not exist.                                 | 404               | Verify identifier/state and refresh local data.     |
| inactive | `ZONE_INACTIVE`  | Zone exists but is disabled for routing/pricing references. | 400               | Use an active resource/account or reactivate first. |

## City

| key      | code             | description                                         | defaultHttpStatus | clientAction                                        |
| -------- | ---------------- | --------------------------------------------------- | ----------------- | --------------------------------------------------- |
| notFound | `CITY_NOT_FOUND` | City entity does not exist.                         | 404               | Verify identifier/state and refresh local data.     |
| inactive | `CITY_INACTIVE`  | City exists but is inactive for dependent entities. | 400               | Use an active resource/account or reactivate first. |

## Order

| key      | code              | description                  | defaultHttpStatus | clientAction                                    |
| -------- | ----------------- | ---------------------------- | ----------------- | ----------------------------------------------- |
| notFound | `ORDER_NOT_FOUND` | Order entity does not exist. | 404               | Verify identifier/state and refresh local data. |

## Customer

| key      | code                 | description                                                  | defaultHttpStatus | clientAction                                        |
| -------- | -------------------- | ------------------------------------------------------------ | ----------------- | --------------------------------------------------- |
| notFound | `CUSTOMER_NOT_FOUND` | Customer entity does not exist.                              | 404               | Verify identifier/state and refresh local data.     |
| inactive | `CUSTOMER_INACTIVE`  | Customer exists but cannot be used for new order operations. | 400               | Use an active resource/account or reactivate first. |

## Dispatch Requests

| key      | code                         | description                        | defaultHttpStatus | clientAction                                    |
| -------- | ---------------------------- | ---------------------------------- | ----------------- | ----------------------------------------------- |
| notFound | `DISPATCH_REQUEST_NOT_FOUND` | Dispatch request entity not found. | 404               | Verify identifier/state and refresh local data. |

## Pricing Templates

| key      | code                         | description                                                | defaultHttpStatus | clientAction                                        |
| -------- | ---------------------------- | ---------------------------------------------------------- | ----------------- | --------------------------------------------------- |
| notFound | `PRICING_TEMPLATE_NOT_FOUND` | Pricing template not found.                                | 404               | Verify identifier/state and refresh local data.     |
| inactive | `PRICING_TEMPLATE_INACTIVE`  | Pricing template exists but is not allowed for active use. | 400               | Use an active resource/account or reactivate first. |

## Pricing Lists

| key      | code                     | description                                                     | defaultHttpStatus | clientAction                                        |
| -------- | ------------------------ | --------------------------------------------------------------- | ----------------- | --------------------------------------------------- |
| notFound | `PRICING_LIST_NOT_FOUND` | Pricing list not found.                                         | 404               | Verify identifier/state and refresh local data.     |
| inactive | `PRICING_LIST_INACTIVE`  | Pricing list exists but is not usable for pricing calculations. | 400               | Use an active resource/account or reactivate first. |

## Invoice

| key      | code                | description                    | defaultHttpStatus | clientAction                                    |
| -------- | ------------------- | ------------------------------ | ----------------- | ----------------------------------------------- |
| notFound | `INVOICE_NOT_FOUND` | Invoice entity does not exist. | 404               | Verify identifier/state and refresh local data. |
| periodAlreadyExists | `INVOICE_PERIOD_ALREADY_EXISTS` | Invoice month/year pair already exists. | 409 | Use a different month/year pair or update existing invoice. |

## Trip

| key      | code             | description                 | defaultHttpStatus | clientAction                                    |
| -------- | ---------------- | --------------------------- | ----------------- | ----------------------------------------------- |
| notFound | `TRIP_NOT_FOUND` | Trip entity does not exist. | 404               | Verify identifier/state and refresh local data. |

## Rider Exception Reasons

| key      | code                               | description                                               | defaultHttpStatus | clientAction                                        |
| -------- | ---------------------------------- | --------------------------------------------------------- | ----------------- | --------------------------------------------------- |
| notFound | `RIDER_EXCEPTION_REASON_NOT_FOUND` | Rider exception reason not found.                         | 404               | Verify identifier/state and refresh local data.     |
| inactive | `RIDER_EXCEPTION_REASON_INACTIVE`  | Reason exists but is not valid for new exception actions. | 400               | Use an active resource/account or reactivate first. |

## Store Exception Reasons

| key      | code                               | description                                               | defaultHttpStatus | clientAction                                        |
| -------- | ---------------------------------- | --------------------------------------------------------- | ----------------- | --------------------------------------------------- |
| notFound | `STORE_EXCEPTION_REASON_NOT_FOUND` | Store exception reason not found.                         | 404               | Verify identifier/state and refresh local data.     |
| inactive | `STORE_EXCEPTION_REASON_INACTIVE`  | Reason exists but is not valid for new exception actions. | 400               | Use an active resource/account or reactivate first. |
