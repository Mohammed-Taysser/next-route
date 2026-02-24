import { StatusCodes } from 'http-status-codes';

import type { ErrorCode } from './error-codes.constant';

export class ApiError extends Error {
  readonly statusCode: number;
  readonly code: ErrorCode;
  readonly details?: unknown;

  constructor(
    code: ErrorCode,
    message: string,
    statusCode: number = StatusCodes.BAD_REQUEST,
    details?: unknown
  ) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.statusCode = statusCode;
    this.details = details;
  }
}
