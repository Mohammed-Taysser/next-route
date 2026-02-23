import { Router } from 'express';

import authenticateMiddleware from '@/shared/middleware/authenticate.middleware';
import validateRequest from '@/shared/middleware/validate-request.middleware';
import tripController from './trip.controller';
import tripDTO from './trip.dto';

const tripRoutes = Router();

// Make All Endpoints Private
tripRoutes.use(authenticateMiddleware);

tripRoutes.route('/').get(validateRequest(tripDTO.getTripsList), tripController.getTrips);

tripRoutes
  .route('/:tripId')
  .get(validateRequest(tripDTO.getTripById), tripController.getTripById)
  .delete(validateRequest(tripDTO.getTripById), tripController.deleteTrip);

tripRoutes
  .route('/:tripId/orders')
  .get(validateRequest(tripDTO.getTripById), tripController.getTripOrders);

tripRoutes
  .route('/:tripId/routes')
  .get(validateRequest(tripDTO.getTripById), tripController.getTripRoutes);

tripRoutes.route('/basic').get(validateRequest(tripDTO.getTripsList), tripController.getTripsList);

export default tripRoutes;
