import { Request, Response } from 'express';

import responseService from '@/shared/services/response.service';
import { TypedRequest } from '@/types/express';
import type { AuthDTO } from './auth.type';
import authService from './auth.service';

async function login(req: Request, response: Response) {
  const request = req as TypedRequest<AuthDTO['login']>;
  const data = request.parsedBody;

  const authPayload = await authService.login(data.email, data.password);

  responseService.success(response, {
    message: 'Login successful',
    data: authPayload,
  });
}

function refreshToken(req: Request, response: Response) {
  const request = req as TypedRequest<AuthDTO['refreshToken']>;
  const { refreshToken } = request.parsedBody;

  const authTokens = authService.refreshToken(refreshToken);

  responseService.success(response, {
    message: 'New access token issued',
    data: authTokens,
  });
}

async function switchUser(req: Request, response: Response) {
  const request = req as TypedRequest<AuthDTO['switchUser']>;
  const { userId } = request.parsedBody;

  const authPayload = await authService.switchUser(userId);

  responseService.success(response, {
    message: 'Switched user successfully',
    data: authPayload,
  });
}

const authController = {
  login,
  refreshToken,
  switchUser,
};

export default authController;
