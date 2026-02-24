const commonErrorCodes = {
  validationError: 'VALIDATION_ERROR',
  unauthorized: 'UNAUTHORIZED',
  forbidden: 'FORBIDDEN',
  notFound: 'NOT_FOUND',
  resourceInUse: 'RESOURCE_IN_USE',
  internalError: 'INTERNAL_ERROR',
} as const;

const apiVersionErrorCodes = {
  unsupported: 'API_VERSION_UNSUPPORTED',
  required: 'API_VERSION_REQUIRED',
  mismatch: 'API_VERSION_MISMATCH',
  headerInvalid: 'API_VERSION_HEADER_INVALID',
} as const;

const userErrorCodes = {
  notFound: 'USER_NOT_FOUND',
  inactive: 'USER_NOT_ACTIVE',
  blocked: 'USER_BLOCKED',
  emailAlreadyExists: 'USER_EMAIL_ALREADY_EXISTS',
} as const;

const authErrorCodes = {
  invalidCredentials: 'INVALID_CREDENTIALS',
  tokenInvalid: 'TOKEN_INVALID',
  tokenExpired: 'TOKEN_EXPIRED',
  authSessionNotFound: 'AUTH_SESSION_NOT_FOUND',
  authSessionAlreadyRevoked: 'AUTH_SESSION_ALREADY_REVOKED',
  authSessionRevokeForbidden: 'AUTH_SESSION_REVOKE_FORBIDDEN',
  authSessionLimitExceeded: 'AUTH_SESSION_LIMIT_EXCEEDED',
  switchUserForbidden: 'SWITCH_USER_FORBIDDEN',
  switchUserTargetNotFound: 'SWITCH_USER_TARGET_NOT_FOUND',
  switchUserReasonRequired: 'SWITCH_USER_REASON_REQUIRED',
  mfaRequired: 'MFA_REQUIRED',
  resetTokenNotFound: 'RESET_TOKEN_NOT_FOUND',
  resetTokenExpired: 'RESET_TOKEN_EXPIRED',
  resetTokenInvalid: 'RESET_TOKEN_INVALID',
  emailVerificationTokenExpired: 'EMAIL_VERIFICATION_TOKEN_EXPIRED',
  emailVerificationTokenInvalid: 'EMAIL_VERIFICATION_TOKEN_INVALID',
  emailAlreadyVerified: 'EMAIL_ALREADY_VERIFIED',

  // Backward-compatible aliases
  userNotFound: userErrorCodes.notFound,
  userNotActive: userErrorCodes.inactive,
  userBlocked: userErrorCodes.blocked,
} as const;

export const errorCodes = {
  common: commonErrorCodes,
  apiVersion: apiVersionErrorCodes,
  auth: authErrorCodes,
  user: userErrorCodes,
  rider: {
    notFound: 'RIDER_NOT_FOUND',
  },
  hubManager: {
    notFound: 'HUB_MANAGER_NOT_FOUND',
  },
  operator: {
    notFound: 'OPERATOR_NOT_FOUND',
  },
  riderShift: {
    notFound: 'RIDER_SHIFT_NOT_FOUND',
    startedAtAlreadyExists: 'RIDER_SHIFT_STARTED_AT_ALREADY_EXISTS',
  },
  riderShiftOvertime: {
    notFound: 'RIDER_SHIFT_OVERTIME_NOT_FOUND',
  },
  riderShiftBreak: {
    notFound: 'RIDER_SHIFT_BREAK_NOT_FOUND',
  },
  hub: {
    notFound: 'HUB_NOT_FOUND',
    inactive: 'HUB_INACTIVE',
  },
  store: {
    notFound: 'STORE_NOT_FOUND',
    inactive: 'STORE_INACTIVE',
    zoneHubMismatch: 'STORE_ZONE_HUB_MISMATCH',
  },
  storeUser: {
    notFound: 'STORE_USER_NOT_FOUND',
  },
  brandUser: {
    notFound: 'BRAND_USER_NOT_FOUND',
    storeBrandMismatch: 'BRAND_USER_STORE_BRAND_MISMATCH',
  },
  brand: {
    notFound: 'BRAND_NOT_FOUND',
    inactive: 'BRAND_INACTIVE',
  },
  zone: {
    notFound: 'ZONE_NOT_FOUND',
    inactive: 'ZONE_INACTIVE',
  },
  city: {
    notFound: 'CITY_NOT_FOUND',
    inactive: 'CITY_INACTIVE',
  },
  order: {
    notFound: 'ORDER_NOT_FOUND',
  },
  customer: {
    notFound: 'CUSTOMER_NOT_FOUND',
    inactive: 'CUSTOMER_INACTIVE',
  },
  dispatchRequest: {
    notFound: 'DISPATCH_REQUEST_NOT_FOUND',
  },
  pricingTemplate: {
    notFound: 'PRICING_TEMPLATE_NOT_FOUND',
    inactive: 'PRICING_TEMPLATE_INACTIVE',
    zoneHubMismatch: 'PRICING_TEMPLATE_ZONE_HUB_MISMATCH',
  },
  pricingList: {
    notFound: 'PRICING_LIST_NOT_FOUND',
    inactive: 'PRICING_LIST_INACTIVE',
    storeTemplateHubMismatch: 'PRICING_LIST_STORE_TEMPLATE_HUB_MISMATCH',
    zoneTemplateMismatch: 'PRICING_LIST_ZONE_TEMPLATE_MISMATCH',
  },
  invoice: {
    notFound: 'INVOICE_NOT_FOUND',
    periodAlreadyExists: 'INVOICE_PERIOD_ALREADY_EXISTS',
  },
  trip: {
    notFound: 'TRIP_NOT_FOUND',
  },
  riderExceptionReason: {
    notFound: 'RIDER_EXCEPTION_REASON_NOT_FOUND',
    inactive: 'RIDER_EXCEPTION_REASON_INACTIVE',
  },
  storeExceptionReason: {
    notFound: 'STORE_EXCEPTION_REASON_NOT_FOUND',
    inactive: 'STORE_EXCEPTION_REASON_INACTIVE',
  },
} as const;

type NestedErrorCode<T> = T extends string
  ? T
  : T extends Record<string, unknown>
    ? { [K in keyof T]: NestedErrorCode<T[K]> }[keyof T]
    : never;

export type ErrorCode = NestedErrorCode<typeof errorCodes>;
