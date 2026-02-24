import type { NextFunction, Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';

import { logger } from '../../apps/logger';
import { ApiError } from '../http/api-error.error';
import { errorCodes } from '../http/error-codes.constant';
import { mapPrismaErrorToApiError } from '../http/prisma-error-mapper';

function toErrorLogObject(error: unknown) {
  if (error instanceof Error) {
    return {
      name: error.name,
      message: error.message,
      stack: error.stack,
    };
  }

  return {
    message: String(error),
  };
}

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
    const logContext = {
      requestId,
      method: req.method,
      path: req.originalUrl,
      code: error.code,
      statusCode: error.statusCode,
      details: error.details,
      error: toErrorLogObject(error),
    };

    if (requestLogger) {
      requestLogger.warn(logContext, error.message);
    } else {
      logger.warn(logContext, error.message);
    }

    res.status(error.statusCode).json({
      error: error.message,
      code: error.code,
      details: error.details,
      requestId,
    });
    return;
  }

  const prismaMappedError = mapPrismaErrorToApiError(error);

  if (prismaMappedError) {
    const logContext = {
      requestId,
      method: req.method,
      path: req.originalUrl,
      code: prismaMappedError.code,
      statusCode: prismaMappedError.statusCode,
      details: prismaMappedError.details,
      mappedError: toErrorLogObject(prismaMappedError),
      sourceError: toErrorLogObject(error),
    };

    if (requestLogger) {
      requestLogger.warn(logContext, prismaMappedError.message);
    } else {
      logger.warn(logContext, prismaMappedError.message);
    }

    res.status(prismaMappedError.statusCode).json({
      error: prismaMappedError.message,
      code: prismaMappedError.code,
      details: prismaMappedError.details,
      requestId,
    });
    return;
  }

  logger.error(
    {
      requestId,
      method: req.method,
      path: req.originalUrl,
      error: toErrorLogObject(error),
    },
    'Unhandled error'
  );

  res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
    error: 'Internal server error',
    code: errorCodes.common.internalError,
    requestId,
  });
}
