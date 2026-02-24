import { TypedAuthenticatedRequest, UserTokenPayload } from '@/types/express';
import { NextFunction, Request, Response } from 'express';
import { ApiError } from '../http/api-error.error';
import { errorCodes } from '../http/error-codes.constant';
import { StatusCodes } from 'http-status-codes';
import tokenService from '../services/token.service';
import userService from '../services/user.service';

async function authenticateMiddleware(req: Request, _res: Response, next: NextFunction) {
  try {
    const request = req as TypedAuthenticatedRequest;
    const authHeader = request.headers.authorization;

    // Missing header
    if (!authHeader) {
      throw new ApiError(
        errorCodes.auth.tokenInvalid,
        'Authorization header missing',
        StatusCodes.UNAUTHORIZED
      );
    }

    // Must start with "Bearer "
    const [scheme, token] = authHeader.split(' ');

    if (scheme !== 'Bearer' || !token) {
      throw new ApiError(
        errorCodes.auth.tokenInvalid,
        'Invalid Authorization format',
        StatusCodes.UNAUTHORIZED
      );
    }

    let decoded: UserTokenPayload;
    try {
      decoded = tokenService.verifyToken<UserTokenPayload>(token.trim());
    } catch {
      throw new ApiError(
        errorCodes.auth.tokenInvalid,
        'Invalid or expired token',
        StatusCodes.UNAUTHORIZED
      );
    }

    // Defensive guard
    if (!decoded?.id) {
      throw new ApiError(
        errorCodes.auth.tokenInvalid,
        'Invalid Authorization format',
        StatusCodes.UNAUTHORIZED
      );
    }

    // Fetch only required user details (minimal)
    const user = await userService.getUserById(decoded.id);

    if (!user) {
      throw new ApiError(errorCodes.user.notFound, 'User not found', StatusCodes.NOT_FOUND);
    }

    if (!user.isActive) {
      throw new ApiError(errorCodes.user.inactive, 'User is inactive', StatusCodes.FORBIDDEN);
    }

    request.user = {
      id: user.id,
      name: user.name,
      email: user.email,
    };
    return next();
  } catch (err) {
    return next(err);
  }
}

export default authenticateMiddleware;
