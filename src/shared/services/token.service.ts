import { env } from '@/apps/env';
import { UserTokenPayload } from '@/types/express';
import bcrypt from 'bcrypt';
import jwt, { JwtPayload } from 'jsonwebtoken';
import { errorCodes } from '../http/error-codes.constant';
import { ApiError } from '../http/api-error.error';
import { StatusCodes } from 'http-status-codes';

class TokenService {
  private readonly SECRET = env.jwt.secret;
  private readonly ACCESS_EXPIRY = env.jwt.accessExpiresIn;
  private readonly REFRESH_EXPIRY = env.jwt.refreshExpiresIn;

  private preparePayload(payload: UserTokenPayload): UserTokenPayload {
    return {
      id: payload.id,
      email: payload.email,
    };
  }

  async hash(password: string): Promise<string> {
    return bcrypt.hash(password, 10);
  }

  async compare(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }

  signAccessToken(payload: UserTokenPayload): string {
    return jwt.sign(this.preparePayload(payload), this.SECRET, {
      expiresIn: this.ACCESS_EXPIRY,
    });
  }

  signRefreshToken(payload: UserTokenPayload): string {
    return jwt.sign(this.preparePayload(payload), this.SECRET, {
      expiresIn: this.REFRESH_EXPIRY,
    });
  }

  verifyToken<T extends JwtPayload = JwtPayload>(token: string): T {
    try {
      return jwt.verify(token, this.SECRET) as T;
    } catch (error) {
      // Convert all JWT errors to UnauthorizedError
      if (error instanceof jwt.TokenExpiredError) {
        throw new ApiError(
          errorCodes.auth.tokenExpired,
          'Token has expired',
          StatusCodes.UNAUTHORIZED
        );
      }
      if (error instanceof jwt.JsonWebTokenError) {
        throw new ApiError(errorCodes.auth.tokenInvalid, 'Invalid token', StatusCodes.UNAUTHORIZED);
      }
      if (error instanceof jwt.NotBeforeError) {
        throw new ApiError(
          errorCodes.auth.tokenInvalid,
          'Token not yet valid',
          StatusCodes.UNAUTHORIZED
        );
      }
      // Re-throw any other unexpected errors
      throw error;
    }
  }
}

const tokenService = new TokenService();

export default tokenService;
