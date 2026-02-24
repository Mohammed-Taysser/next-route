import { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';

import { ValidateRequestSchemas } from '@/types/express';
import { StatusCodes } from 'http-status-codes';
import { ApiError } from '../http/api-error.error';
import { errorCodes } from '../http/error-codes.constant';

function validateRequest(schemas: ValidateRequestSchemas) {
  return (request: Request, _res: Response, next: NextFunction) => {
    try {
      if (schemas.body) {
        const result = schemas.body.safeParse(request.body ?? {});
        if (!result.success) {
          throw result.error;
        }
        request.parsedBody = result.data;
      }

      if (schemas.query) {
        const result = schemas.query.safeParse(request.query);
        if (!result.success) {
          throw result.error;
        }
        request.parsedQuery = result.data;
      }

      if (schemas.params) {
        const result = schemas.params.safeParse(request.params);
        if (!result.success) {
          throw result.error;
        }
        request.parsedParams = result.data;
      }

      next();
    } catch (err) {
      if (err instanceof ZodError) {
        const errors = err.issues.map((i) => `${i.path.join('.')}: ${i.message}`);

        return next(
          new ApiError(
            errorCodes.common.validationError,
            errors.join(' | '),
            StatusCodes.BAD_REQUEST,
            errors
          )
        );
      }

      return next(err);
    }
  };
}

export default validateRequest;
