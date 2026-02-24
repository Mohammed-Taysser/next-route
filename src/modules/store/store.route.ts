import { Router } from 'express';

import authenticateMiddleware from '@/shared/middleware/authenticate.middleware';
import validateRequest from '@/shared/middleware/validate-request.middleware';
import storeController from './store.controller';
import storeDTO from './store.dto';

const storeRoutes = Router();

// Make All Endpoints Private
storeRoutes.use(authenticateMiddleware);

storeRoutes
  .route('/')
  .get(validateRequest(storeDTO.getStoresList), storeController.getStores)
  .post(validateRequest(storeDTO.createStore), storeController.createStore);

storeRoutes
  .route('/basic')
  .get(validateRequest(storeDTO.getStoresList), storeController.getStoresList);

storeRoutes
  .route('/:storeId')
  .get(validateRequest(storeDTO.getStoreById), storeController.getStoreById)
  .patch(validateRequest(storeDTO.updateStore), storeController.updateStore)
  .delete(validateRequest(storeDTO.getStoreById), storeController.deleteStore);

export default storeRoutes;
