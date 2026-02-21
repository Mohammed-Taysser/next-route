import type { NextFunction, Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';

import { logger } from '../../apps/logger';
import { ApiError } from '../http/apiError.error';
import { errorCodes } from '../http/errorCodes.constant';

export function errorHandlerMiddleware(
  error: unknown,
  req: Request,
  res: Response,
  _next: NextFunction
): void {
  const requestId = req.requestId;
  const requestLogger = (
    req as Request & { log?: { warn: (context: unknown, message: string) => void } }
  ).log;

  if (error instanceof ApiError) {
    requestLogger?.warn(
      {
        requestId,
        code: error.code,
        details: error.details,
      },
      error.message
    );

    res.status(error.statusCode).json({
      error: error.message,
      code: error.code,
      details: error.details,
      requestId,
    });
    return;
  }

  logger.error({ requestId, error }, 'Unhandled error');

  res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
    error: 'Internal server error',
    code: errorCodes.common.internalError,
    requestId,
  });
}
