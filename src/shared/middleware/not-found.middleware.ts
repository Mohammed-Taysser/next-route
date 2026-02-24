import type { NextFunction, Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';

import { ApiError } from '../http/api-error.error';
import { errorCodes } from '../http/error-codes.constant';

export function notFoundMiddleware(_req: Request, _res: Response, next: NextFunction): void {
  next(new ApiError(errorCodes.common.notFound, 'Resource not found', StatusCodes.NOT_FOUND));
}
