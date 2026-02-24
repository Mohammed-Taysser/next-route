import { Router } from 'express';

import authenticateMiddleware from '@/shared/middleware/authenticate.middleware';
import validateRequest from '@/shared/middleware/validate-request.middleware';
import hubController from './hub.controller';
import hubDTO from './hub.dto';

const hubRoutes = Router();

// Make All Endpoints Private
hubRoutes.use(authenticateMiddleware);

hubRoutes
  .route('/')
  .get(validateRequest(hubDTO.getHubsList), hubController.getHubs)
  .post(validateRequest(hubDTO.createHub), hubController.createHub);

hubRoutes
  .route('/basic')
  .get(validateRequest(hubDTO.getHubsList), hubController.getHubsList);

hubRoutes
  .route('/:hubId')
  .get(validateRequest(hubDTO.getHubById), hubController.getHubById)
  .patch(validateRequest(hubDTO.updateHub), hubController.updateHub)
  .delete(validateRequest(hubDTO.getHubById), hubController.deleteHub);

export default hubRoutes;
