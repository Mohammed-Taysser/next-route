import { Request } from 'express';
import z from 'zod';

import 'express-serve-static-core';

interface UserTokenPayload {
  id: string;
  email: string;
}

interface AuthenticatedUser {
  id: bigint;
  name: string;
  email: string;
}

interface DateRangeInput {
  startDate?: Date;
  endDate?: Date;
}

declare module 'express-serve-static-core' {
  interface Request {
    requestId?: string;
    correlationId?: string;
    apiVersion?: string;
    authUserId?: number;
    authRole?: AppRole;
    authSessionId?: string;

    parsedQuery?: unknown;
    parsedParams?: unknown;
    parsedBody?: unknown;
    rawBody?: string;
  }
}

interface ValidateRequestSchemas {
  body?: z.ZodType;
  query?: z.ZodType;
  params?: z.ZodType;
}

type InferOrEmpty<T> = T extends z.ZodType ? z.infer<T> : Record<string, never>;

type InferRequest<T extends ValidateRequestSchemas> = {
  body: InferOrEmpty<T['body']>;
  params: InferOrEmpty<T['params']>;
  query: InferOrEmpty<T['query']>;
};

type TypedRequest<T extends ValidateRequestSchemas> = Request &
  InferRequest<T> & {
    parsedQuery: InferOrEmpty<T['query']>;
    parsedParams: InferOrEmpty<T['params']>;
    parsedBody: InferOrEmpty<T['body']>;
  };
type TypedAuthenticatedRequest<T extends ValidateRequestSchemas = ValidateRequestSchemas> =
  TypedRequest<T> &
    InferRequest<T> & {
      user: AuthenticatedUser;
    };
