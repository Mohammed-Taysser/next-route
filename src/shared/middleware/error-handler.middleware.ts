import type { NextFunction, Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import type { ServerResponse } from 'node:http';

import { logger } from '../../apps/logger';
import { ApiError } from '../http/api-error.error';
import { errorCodes } from '../http/error-codes.constant';
import { mapPrismaErrorToApiError } from '../http/prisma-error-mapper';

type RequestLogger = {
  warn: (context: unknown, message: string) => void;
  error: (context: unknown, message: string) => void;
};

type ParsingError = Error & {
  status?: number;
  type?: string;
  body?: unknown;
};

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

function getRequestLogger(req: Request): RequestLogger | undefined {
  return (req as Request & { log?: RequestLogger }).log;
}

function markErrorLogged(res: Response): void {
  (res as Response & ServerResponse & { __errorLogged?: boolean }).__errorLogged = true;
}

function sendErrorResponse(res: Response, requestId: string | undefined, error: ApiError): void {
  markErrorLogged(res);
  res.status(error.statusCode).json({
    error: error.message,
    code: error.code,
    details: error.details,
    requestId,
  });
}

function toLogBase(req: Request) {
  return {
    requestId: req.requestId,
    method: req.method,
    path: req.originalUrl,
  };
}

function mapParsingErrorToApiError(error: unknown): ApiError | null {
  if (!(error instanceof Error)) {
    return null;
  }

  const parsingError = error as ParsingError;
  const isInvalidJson =
    parsingError.type === 'entity.parse.failed' ||
    (error instanceof SyntaxError &&
      parsingError.status === StatusCodes.BAD_REQUEST &&
      Object.hasOwn(parsingError, 'body'));

  if (!isInvalidJson) {
    return null;
  }

  return new ApiError(
    errorCodes.common.validationError,
    'Invalid JSON body',
    StatusCodes.BAD_REQUEST,
    ['Request body must be valid JSON']
  );
}

export function errorHandlerMiddleware(
  error: unknown,
  req: Request,
  res: Response,
  _next: NextFunction
): void {
  const requestLogger = getRequestLogger(req);
  const mappedError =
    error instanceof ApiError
      ? error
      : (mapParsingErrorToApiError(error) ?? mapPrismaErrorToApiError(error));

  if (mappedError) {
    const logContext = {
      ...toLogBase(req),
      code: mappedError.code,
      statusCode: mappedError.statusCode,
      details: mappedError.details,
      error: toErrorLogObject(mappedError),
      ...(error instanceof ApiError ? {} : { sourceError: toErrorLogObject(error) }),
    };

    if (requestLogger) {
      requestLogger.warn(logContext, mappedError.message);
    } else {
      logger.warn(logContext, mappedError.message);
    }
    sendErrorResponse(res, req.requestId, mappedError);
    return;
  }

  const unhandledContext = {
    ...toLogBase(req),
    error: toErrorLogObject(error),
  };

  if (requestLogger) {
    requestLogger.error(unhandledContext, 'Unhandled error');
  } else {
    logger.error(unhandledContext, 'Unhandled error');
  }
  sendErrorResponse(
    res,
    req.requestId,
    new ApiError(
      errorCodes.common.internalError,
      'Internal server error',
      StatusCodes.INTERNAL_SERVER_ERROR
    )
  );
}
