import { Router } from 'express';

import authenticateMiddleware from '@/shared/middleware/authenticate.middleware';
import validateRequest from '@/shared/middleware/validate-request.middleware';
import storeUserController from './store-user.controller';
import storeUserDTO from './store-user.dto';

const storeUserRoutes = Router();

// Make All Endpoints Private
storeUserRoutes.use(authenticateMiddleware);

storeUserRoutes
  .route('/')
  .get(validateRequest(storeUserDTO.getStoreUsersList), storeUserController.getStoreUsers)
  .post(validateRequest(storeUserDTO.createStoreUser), storeUserController.createStoreUser);

storeUserRoutes
  .route('/basic')
  .get(validateRequest(storeUserDTO.getStoreUsersList), storeUserController.getStoreUsersList);

storeUserRoutes
  .route('/:storeUserId')
  .get(validateRequest(storeUserDTO.getStoreUserById), storeUserController.getStoreUserById)
  .patch(validateRequest(storeUserDTO.updateStoreUser), storeUserController.updateStoreUser)
  .delete(validateRequest(storeUserDTO.getStoreUserById), storeUserController.deleteStoreUser);

export default storeUserRoutes;
