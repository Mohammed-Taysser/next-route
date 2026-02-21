import { Router } from 'express';

import authController from './auth.controller';
import authDTO from './auth.dto';
import validateRequest from '@/shared/middleware/validate-request.middleware';
import authenticateMiddleware from '@/shared/middleware/authenticate.middleware';

const authRoutes = Router();

authRoutes.post('/login', validateRequest(authDTO.login), authController.login);
authRoutes.post(
  '/refresh-token',
  validateRequest(authDTO.refreshToken),
  authController.refreshToken
);

authRoutes.post(
  '/switch-user',
  authenticateMiddleware,
  validateRequest(authDTO.switchUser),
  authController.switchUser
);

export default authRoutes;
