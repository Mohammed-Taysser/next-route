import prisma from '@/apps/prisma';
import tokenService from '@/shared/services/token.service';
import { StatusCodes } from 'http-status-codes';
import { ApiError } from '@/shared/http/apiError.error';
import { errorCodes } from '@/shared/http/errorCodes.constant';
import type { User } from '@/generated';
import type { UserTokenPayload } from '@/types/express';

type AuthTokens = {
  accessToken: string;
  refreshToken: string;
};

type AuthPayload = AuthTokens & {
  user: Omit<User, 'password'>;
};

class AuthService {
  getUserById(id: bigint) {
    return prisma.user.findUnique({ where: { id } });
  }

  async getUserByIdOrThrow(id: bigint) {
    const user = await this.getUserById(id);

    if (!user) {
      throw new ApiError(errorCodes.user.notFound, 'User not found', StatusCodes.NOT_FOUND);
    }

    return user;
  }

  getUserByEmail(email: string) {
    return prisma.user.findUnique({ where: { email } });
  }

  async login(email: string, password: string): Promise<AuthPayload> {
    const user = await this.getUserByEmail(email);

    if (!user) {
      throw new ApiError(
        errorCodes.auth.invalidCredentials,
        'Invalid credentials',
        StatusCodes.BAD_REQUEST
      );
    }

    const valid = await tokenService.compare(password, user.password);

    if (!valid) {
      throw new ApiError(
        errorCodes.auth.invalidCredentials,
        'Invalid credentials',
        StatusCodes.BAD_REQUEST
      );
    }

    if (!user.isActive) {
      throw new ApiError(errorCodes.user.inactive, 'User is inactive', StatusCodes.FORBIDDEN);
    }

    return this.buildAuthPayload(user);
  }

  refreshToken(refreshToken: string): AuthTokens {
    try {
      const payload = tokenService.verifyToken<UserTokenPayload>(refreshToken);

      return {
        accessToken: tokenService.signAccessToken(payload),
        refreshToken: tokenService.signRefreshToken(payload),
      };
    } catch {
      throw new ApiError(
        errorCodes.auth.tokenInvalid,
        'Invalid Or Expired Refresh Token',
        StatusCodes.UNAUTHORIZED
      );
    }
  }

  async switchUser(userId: bigint): Promise<AuthPayload> {
    const user = await this.getUserByIdOrThrow(userId);

    if (!user.isActive) {
      throw new ApiError(errorCodes.user.inactive, 'User is inactive', StatusCodes.FORBIDDEN);
    }

    return this.buildAuthPayload(user);
  }

  private buildAuthPayload(user: User): AuthPayload {
    const tokenPayload: UserTokenPayload = { id: user.id, email: user.email };
    const { password, ...restUser } = user;

    return {
      accessToken: tokenService.signAccessToken(tokenPayload),
      refreshToken: tokenService.signRefreshToken(tokenPayload),
      user: restUser,
    };
  }
}

export default new AuthService();
