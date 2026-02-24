import { Router } from 'express';

import authenticateMiddleware from '@/shared/middleware/authenticate.middleware';
import validateRequest from '@/shared/middleware/validate-request.middleware';
import dispatchRequestController from './dispatch-request.controller';
import dispatchRequestDTO from './dispatch-request.dto';

const dispatchRequestRoutes = Router();

// Make All Endpoints Private
dispatchRequestRoutes.use(authenticateMiddleware);

dispatchRequestRoutes
  .route('/')
  .get(
    validateRequest(dispatchRequestDTO.getDispatchRequestsList),
    dispatchRequestController.getDispatchRequests
  );

dispatchRequestRoutes
  .route('/basic')
  .get(
    validateRequest(dispatchRequestDTO.getDispatchRequestsList),
    dispatchRequestController.getDispatchRequestsList
  );

dispatchRequestRoutes
  .route('/:dispatchRequestId')
  .get(
    validateRequest(dispatchRequestDTO.getDispatchRequestById),
    dispatchRequestController.getDispatchRequestById
  )
  .delete(
    validateRequest(dispatchRequestDTO.getDispatchRequestById),
    dispatchRequestController.deleteDispatchRequest
  );

dispatchRequestRoutes
  .route('/:dispatchRequestId/orders')
  .get(
    validateRequest(dispatchRequestDTO.getDispatchRequestById),
    dispatchRequestController.getDispatchRequestOrders
  );

dispatchRequestRoutes
  .route('/:dispatchRequestId/trip')
  .get(
    validateRequest(dispatchRequestDTO.getDispatchRequestById),
    dispatchRequestController.getDispatchRequestActiveTrip
  );

export default dispatchRequestRoutes;
