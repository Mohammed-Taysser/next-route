import { Request, Response } from 'express';

import { ApiError } from '@/shared/http/apiError.error';
import { errorCodes } from '@/shared/http/errorCodes.constant';
import responseService from '@/shared/services/response.service';
import tokenService from '@/shared/services/token.service';
import { TypedRequest, UserTokenPayload } from '@/types/express';
import { StatusCodes } from 'http-status-codes';
import { AuthDTO } from './auth.dto';
import authService from './auth.service';

async function login(req: Request, response: Response) {
  const request = req as TypedRequest<AuthDTO['login']>;
  const data = request.parsedBody;

  const user = await authService.getUserByEmail(data.email);

  if (!user) {
    throw new ApiError(
      errorCodes.auth.invalidCredentials,
      'Invalid credentials',
      StatusCodes.BAD_REQUEST
    );
  }

  const valid = await tokenService.compare(data.password, user.password);

  if (!valid) {
    throw new ApiError(
      errorCodes.auth.invalidCredentials,
      'Invalid credentials',
      StatusCodes.BAD_REQUEST
    );
  }

  const payload = { id: user.id, email: user.email };

  const accessToken = tokenService.signAccessToken(payload);
  const refreshToken = tokenService.signRefreshToken(payload);

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { password, ...restUser } = user;

  responseService.success(response, {
    message: 'Login successful',
    data: { accessToken, refreshToken, user: restUser },
  });
}

function refreshToken(req: Request, response: Response) {
  const request = req as TypedRequest<AuthDTO['refreshToken']>;
  const { refreshToken } = request.parsedBody;

  try {
    const payload = tokenService.verifyToken<UserTokenPayload>(refreshToken);

    const newAccessToken = tokenService.signAccessToken(payload);
    const newRefreshToken = tokenService.signRefreshToken(payload);

    responseService.success(response, {
      message: 'New access token issued',
      data: {
        accessToken: newAccessToken,
        refreshToken: newRefreshToken,
      },
    });
  } catch {
    throw new ApiError(
      errorCodes.auth.tokenInvalid,
      'Invalid Or Expired Refresh Token',
      StatusCodes.UNAUTHORIZED
    );
  }
}

async function switchUser(req: Request, response: Response) {
  const request = req as TypedRequest<AuthDTO['switchUser']>;
  const { userId } = request.parsedBody;

  const user = await authService.getUserById(userId);

  if (!user) {
    throw new ApiError(errorCodes.auth.userNotFound, 'User not found', StatusCodes.NOT_FOUND);
  }

  const payload = { id: user.id, email: user.email };

  const accessToken = tokenService.signAccessToken(payload);
  const refreshToken = tokenService.signRefreshToken(payload);

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { password, ...restUser } = user;

  responseService.success(response, {
    message: 'Switched user successfully',
    data: { accessToken, refreshToken, user: restUser },
  });
}

const authController = {
  login,
  refreshToken,
  switchUser,
};

export default authController;
