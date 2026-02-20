export const errorCodes = {
  apiVersionUnsupported: "API_VERSION_UNSUPPORTED",
  apiVersionRequired: "API_VERSION_REQUIRED",
  apiVersionMismatch: "API_VERSION_MISMATCH",
  apiVersionHeaderInvalid: "API_VERSION_HEADER_INVALID",
  notFound: "NOT_FOUND",
  internalError: "INTERNAL_ERROR"
} as const;

export type ErrorCode = (typeof errorCodes)[keyof typeof errorCodes];
