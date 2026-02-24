import { Router } from 'express';

import authenticateMiddleware from '@/shared/middleware/authenticate.middleware';
import validateRequest from '@/shared/middleware/validate-request.middleware';
import zoneController from './zone.controller';
import zoneDTO from './zone.dto';

const zoneRoutes = Router();

// Make All Endpoints Private
zoneRoutes.use(authenticateMiddleware);

zoneRoutes
  .route('/')
  .get(validateRequest(zoneDTO.getZonesList), zoneController.getZones)
  .post(validateRequest(zoneDTO.createZone), zoneController.createZone);

zoneRoutes
  .route('/basic')
  .get(validateRequest(zoneDTO.getZonesList), zoneController.getZonesList);

zoneRoutes
  .route('/:zoneId')
  .get(validateRequest(zoneDTO.getZoneById), zoneController.getZoneById)
  .patch(validateRequest(zoneDTO.updateZone), zoneController.updateZone)
  .delete(validateRequest(zoneDTO.getZoneById), zoneController.deleteZone);

export default zoneRoutes;
