import type { NextFunction, Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';

import { ApiError } from '../http/apiError.error';
import { errorCodes } from '../http/errorCodes.constant';

export function notFoundMiddleware(_req: Request, _res: Response, next: NextFunction): void {
  next(new ApiError(errorCodes.common.notFound, 'Resource not found', StatusCodes.NOT_FOUND));
}
