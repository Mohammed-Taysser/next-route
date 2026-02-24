import { randomUUID } from 'node:crypto';

import type { NextFunction, Request, Response } from 'express';

import { runWithRequestContext } from '../context/request-context.context';

function getHeaderValue(req: Request, name: string): string | undefined {
  const value = req.header(name);
  if (!value) {
    return undefined;
  }
  return value.trim() || undefined;
}

export function requestContextMiddleware(req: Request, res: Response, next: NextFunction): void {
  const requestId = getHeaderValue(req, 'X-Request-Id') ?? randomUUID();
  const correlationId = getHeaderValue(req, 'X-Correlation-Id') ?? requestId;

  req.requestId = requestId;
  req.correlationId = correlationId;
  req.id = requestId;

  res.setHeader('X-Request-Id', requestId);
  res.setHeader('X-Correlation-Id', correlationId);

  runWithRequestContext({ requestId, correlationId }, () => {
    next();
  });
}
