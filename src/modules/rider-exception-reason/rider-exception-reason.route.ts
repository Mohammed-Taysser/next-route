import { Router } from 'express';

import authenticateMiddleware from '@/shared/middleware/authenticate.middleware';
import validateRequest from '@/shared/middleware/validate-request.middleware';
import riderExceptionReasonController from './rider-exception-reason.controller';
import riderExceptionReasonDTO from './rider-exception-reason.dto';

const riderExceptionReasonRoutes = Router();

// Make All Endpoints Private
riderExceptionReasonRoutes.use(authenticateMiddleware);

riderExceptionReasonRoutes
  .route('/')
  .get(
    validateRequest(riderExceptionReasonDTO.getRiderExceptionReasonsList),
    riderExceptionReasonController.getRiderExceptionReasons
  )
  .post(
    validateRequest(riderExceptionReasonDTO.createRiderExceptionReason),
    riderExceptionReasonController.createRiderExceptionReason
  );

riderExceptionReasonRoutes
  .route('/basic')
  .get(
    validateRequest(riderExceptionReasonDTO.getRiderExceptionReasonsList),
    riderExceptionReasonController.getRiderExceptionReasonsList
  );

riderExceptionReasonRoutes
  .route('/:riderExceptionReasonId')
  .get(
    validateRequest(riderExceptionReasonDTO.getRiderExceptionReasonById),
    riderExceptionReasonController.getRiderExceptionReasonById
  )
  .patch(
    validateRequest(riderExceptionReasonDTO.updateRiderExceptionReason),
    riderExceptionReasonController.updateRiderExceptionReason
  )
  .delete(
    validateRequest(riderExceptionReasonDTO.getRiderExceptionReasonById),
    riderExceptionReasonController.deleteRiderExceptionReason
  );

export default riderExceptionReasonRoutes;
