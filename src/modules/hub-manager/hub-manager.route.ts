import { Router } from 'express';

import authenticateMiddleware from '@/shared/middleware/authenticate.middleware';
import validateRequest from '@/shared/middleware/validate-request.middleware';
import hubManagerController from './hub-manager.controller';
import hubManagerDTO from './hub-manager.dto';

const hubManagerRoutes = Router();

// Make All Endpoints Private
hubManagerRoutes.use(authenticateMiddleware);

hubManagerRoutes
  .route('/')
  .get(validateRequest(hubManagerDTO.getHubManagersList), hubManagerController.getHubManagers)
  .post(validateRequest(hubManagerDTO.createHubManager), hubManagerController.createHubManager);

hubManagerRoutes
  .route('/:hubManagerId')
  .get(validateRequest(hubManagerDTO.getHubManagerById), hubManagerController.getHubManagerById)
  .patch(validateRequest(hubManagerDTO.updateHubManager), hubManagerController.updateHubManager)
  .delete(validateRequest(hubManagerDTO.getHubManagerById), hubManagerController.deleteHubManager);

hubManagerRoutes
  .route('/basic')
  .get(validateRequest(hubManagerDTO.getHubManagersList), hubManagerController.getHubManagersList);

export default hubManagerRoutes;
