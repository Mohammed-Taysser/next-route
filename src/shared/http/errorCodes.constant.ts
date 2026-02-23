export const errorCodes = {
  common: {
    validationError: 'VALIDATION_ERROR',
    unauthorized: 'UNAUTHORIZED',
    forbidden: 'FORBIDDEN',
    notFound: 'NOT_FOUND',
    internalError: 'INTERNAL_ERROR',
  },
  apiVersion: {
    unsupported: 'API_VERSION_UNSUPPORTED',
    required: 'API_VERSION_REQUIRED',
    mismatch: 'API_VERSION_MISMATCH',
    headerInvalid: 'API_VERSION_HEADER_INVALID',
  },
  auth: {
    invalidCredentials: 'INVALID_CREDENTIALS',
    tokenInvalid: 'TOKEN_INVALID',
    tokenExpired: 'TOKEN_EXPIRED',
    userNotActive: 'USER_NOT_ACTIVE',
    userNotFound: 'USER_NOT_FOUND',
    userBlocked: 'USER_BLOCKED',
    riderNotFound: 'RIDER_NOT_FOUND',
    hubNotFound: 'HUB_NOT_FOUND',
    hubManagerNotFound: 'HUB_MANAGER_NOT_FOUND',
    operatorNotFound: 'OPERATOR_NOT_FOUND',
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
  },
  hub: {
    notFound: 'HUB_NOT_FOUND',
  },
  store: {
    notFound: 'STORE_NOT_FOUND',
  },
  storeUser: {
    notFound: 'STORE_USER_NOT_FOUND',
  },
  brandUser: {
    notFound: 'BRAND_USER_NOT_FOUND',
  },
  brand: {
    notFound: 'BRAND_NOT_FOUND',
  },
  zone: {
    notFound: 'ZONE_NOT_FOUND',
  },
  city: {
    notFound: 'CITY_NOT_FOUND',
  },
  order: {
    notFound: 'ORDER_NOT_FOUND',
  },
  customer: {
    notFound: 'CUSTOMER_NOT_FOUND',
  },
  dispatchRequest: {
    notFound: 'DISPATCH_REQUEST_NOT_FOUND',
  },
  pricingTemplate: {
    notFound: 'PRICING_TEMPLATE_NOT_FOUND',
  },
  pricingList: {
    notFound: 'PRICING_LIST_NOT_FOUND',
  },
  invoice: {
    notFound: 'INVOICE_NOT_FOUND',
  },
  trip: {
    notFound: 'TRIP_NOT_FOUND',
  },
  riderExceptionReason: {
    notFound: 'RIDER_EXCEPTION_REASON_NOT_FOUND',
  },
  storeExceptionReason: {
    notFound: 'STORE_EXCEPTION_REASON_NOT_FOUND',
  },
} as const;

type ErrorCodeGroupValues<T extends Record<string, string>> = T[keyof T];

export type ErrorCode =
  | ErrorCodeGroupValues<(typeof errorCodes)['common']>
  | ErrorCodeGroupValues<(typeof errorCodes)['apiVersion']>
  | ErrorCodeGroupValues<(typeof errorCodes)['auth']>
  | ErrorCodeGroupValues<(typeof errorCodes)['hub']>
  | ErrorCodeGroupValues<(typeof errorCodes)['store']>
  | ErrorCodeGroupValues<(typeof errorCodes)['brandUser']>
  | ErrorCodeGroupValues<(typeof errorCodes)['brand']>
  | ErrorCodeGroupValues<(typeof errorCodes)['zone']>
  | ErrorCodeGroupValues<(typeof errorCodes)['city']>
  | ErrorCodeGroupValues<(typeof errorCodes)['order']>
  | ErrorCodeGroupValues<(typeof errorCodes)['customer']>
  | ErrorCodeGroupValues<(typeof errorCodes)['dispatchRequest']>
  | ErrorCodeGroupValues<(typeof errorCodes)['pricingTemplate']>
  | ErrorCodeGroupValues<(typeof errorCodes)['pricingList']>
  | ErrorCodeGroupValues<(typeof errorCodes)['invoice']>
  | ErrorCodeGroupValues<(typeof errorCodes)['trip']>
  | ErrorCodeGroupValues<(typeof errorCodes)['storeUser']>
  | ErrorCodeGroupValues<(typeof errorCodes)['riderExceptionReason']>
  | ErrorCodeGroupValues<(typeof errorCodes)['storeExceptionReason']>;
