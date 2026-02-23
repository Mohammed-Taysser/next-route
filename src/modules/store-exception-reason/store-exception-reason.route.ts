import { Router } from 'express';

import authenticateMiddleware from '@/shared/middleware/authenticate.middleware';
import validateRequest from '@/shared/middleware/validate-request.middleware';
import storeExceptionReasonController from './store-exception-reason.controller';
import storeExceptionReasonDTO from './store-exception-reason.dto';

const storeExceptionReasonRoutes = Router();

// Make All Endpoints Private
storeExceptionReasonRoutes.use(authenticateMiddleware);

storeExceptionReasonRoutes
  .route('/')
  .get(
    validateRequest(storeExceptionReasonDTO.getStoreExceptionReasonsList),
    storeExceptionReasonController.getStoreExceptionReasons
  )
  .post(
    validateRequest(storeExceptionReasonDTO.createStoreExceptionReason),
    storeExceptionReasonController.createStoreExceptionReason
  );

storeExceptionReasonRoutes
  .route('/basic')
  .get(
    validateRequest(storeExceptionReasonDTO.getStoreExceptionReasonsList),
    storeExceptionReasonController.getStoreExceptionReasonsList
  );

storeExceptionReasonRoutes
  .route('/:storeExceptionReasonId')
  .get(
    validateRequest(storeExceptionReasonDTO.getStoreExceptionReasonById),
    storeExceptionReasonController.getStoreExceptionReasonById
  )
  .patch(
    validateRequest(storeExceptionReasonDTO.updateStoreExceptionReason),
    storeExceptionReasonController.updateStoreExceptionReason
  )
  .delete(
    validateRequest(storeExceptionReasonDTO.getStoreExceptionReasonById),
    storeExceptionReasonController.deleteStoreExceptionReason
  );

export default storeExceptionReasonRoutes;
