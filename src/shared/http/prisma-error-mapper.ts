import { Prisma } from '@/generated';
import { StatusCodes } from 'http-status-codes';

import { ApiError } from './api-error.error';
import { errorCodes } from './error-codes.constant';

function toTargetList(target: unknown): string[] {
  if (Array.isArray(target)) {
    return target.map((value) => String(value));
  }

  if (typeof target === 'string') {
    return [target];
  }

  return [];
}

export function mapPrismaErrorToApiError(error: unknown): ApiError | null {
  if (!(error instanceof Prisma.PrismaClientKnownRequestError)) {
    return null;
  }

  if (error.code === 'P2002') {
    const target = toTargetList(error.meta?.target);

    if (target.includes('email')) {
      return new ApiError(
        errorCodes.user.emailAlreadyExists,
        'Email already in use',
        StatusCodes.CONFLICT,
        { target }
      );
    }

    if (target.includes('month') && target.includes('year')) {
      return new ApiError(
        errorCodes.invoice.periodAlreadyExists,
        'Invoice period already exists',
        StatusCodes.CONFLICT,
        { target }
      );
    }

    if (target.includes('startedAt') && error.meta?.modelName === 'RiderShift') {
      return new ApiError(
        errorCodes.riderShift.startedAtAlreadyExists,
        'Rider shift startedAt already exists',
        StatusCodes.CONFLICT,
        { target }
      );
    }

    return new ApiError(
      errorCodes.common.validationError,
      `Unique constraint violated: ${target.join(', ') || 'unknown target'}`,
      StatusCodes.CONFLICT,
      { target }
    );
  }

  if (error.code === 'P2003' || error.code === 'P2014') {
    return new ApiError(
      errorCodes.common.resourceInUse,
      'Resource is referenced by other records',
      StatusCodes.CONFLICT,
      {
        fieldName: error.meta?.field_name,
      }
    );
  }

  if (error.code === 'P2025') {
    return new ApiError(
      errorCodes.common.notFound,
      'Requested record was not found',
      StatusCodes.NOT_FOUND
    );
  }

  return null;
}
