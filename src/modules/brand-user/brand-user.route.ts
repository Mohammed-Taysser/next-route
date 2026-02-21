import { Router } from 'express';

import authenticateMiddleware from '@/shared/middleware/authenticate.middleware';
import validateRequest from '@/shared/middleware/validate-request.middleware';
import brandUserController from './brand-user.controller';
import brandUserDTO from './brand-user.dto';

const brandUserRoutes = Router();

// Make All Endpoints Private
brandUserRoutes.use(authenticateMiddleware);

brandUserRoutes
  .route('/')
  .get(validateRequest(brandUserDTO.getBrandUsersList), brandUserController.getBrandUsers)
  .post(validateRequest(brandUserDTO.createBrandUser), brandUserController.createBrandUser);

brandUserRoutes
  .route('/:brandUserId')
  .get(validateRequest(brandUserDTO.getBrandUserById), brandUserController.getBrandUserById)
  .patch(validateRequest(brandUserDTO.updateBrandUser), brandUserController.updateBrandUser)
  .delete(validateRequest(brandUserDTO.getBrandUserById), brandUserController.deleteBrandUser);

brandUserRoutes
  .route('/basic')
  .get(validateRequest(brandUserDTO.getBrandUsersList), brandUserController.getBrandUsersList);

export default brandUserRoutes;
