import { Router } from 'express';

import authController from './auth.controller';
import authDTO from './auth.dto';
import validateRequest from '@/shared/middleware/validate-request.middleware';
import authenticateMiddleware from '@/shared/middleware/authenticate.middleware';

const authRoutes = Router();

authRoutes.route('/login').post(validateRequest(authDTO.login), authController.login);
authRoutes
  .route('/refresh-token')
  .post(validateRequest(authDTO.refreshToken), authController.refreshToken);

// Private Routes
authRoutes
  .route('/switch-user')
  .post(authenticateMiddleware, validateRequest(authDTO.switchUser), authController.switchUser);

export default authRoutes;
