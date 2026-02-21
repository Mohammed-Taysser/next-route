import { Router } from 'express';

import authenticateMiddleware from '@/shared/middleware/authenticate.middleware';
import validateRequest from '@/shared/middleware/validate-request.middleware';
import riderController from './rider.controller';
import riderDTO from './rider.dto';

const riderRoutes = Router();

// Make All Endpoints Private
riderRoutes.use(authenticateMiddleware);

riderRoutes
  .route('/')
  .get(validateRequest(riderDTO.getRidersList), riderController.getRiders)
  .post(validateRequest(riderDTO.createRider), riderController.createRider);

riderRoutes
  .route('/:riderId')
  .get(validateRequest(riderDTO.getRiderById), riderController.getRiderById)
  .patch(validateRequest(riderDTO.updateRider), riderController.updateRider)
  .delete(validateRequest(riderDTO.getRiderById), riderController.deleteRider);

riderRoutes
  .route('/basic')
  .get(validateRequest(riderDTO.getRidersList), riderController.getRidersList);

export default riderRoutes;
