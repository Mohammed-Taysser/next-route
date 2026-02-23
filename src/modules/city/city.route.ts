import { Router } from 'express';

import authenticateMiddleware from '@/shared/middleware/authenticate.middleware';
import validateRequest from '@/shared/middleware/validate-request.middleware';
import cityController from './city.controller';
import cityDTO from './city.dto';

const cityRoutes = Router();

// Make All Endpoints Private
cityRoutes.use(authenticateMiddleware);

cityRoutes
  .route('/')
  .get(validateRequest(cityDTO.getCitiesList), cityController.getCities)
  .post(validateRequest(cityDTO.createCity), cityController.createCity);

cityRoutes
  .route('/:cityId')
  .get(validateRequest(cityDTO.getCityById), cityController.getCityById)
  .patch(validateRequest(cityDTO.updateCity), cityController.updateCity)
  .delete(validateRequest(cityDTO.getCityById), cityController.deleteCity);

cityRoutes
  .route('/basic')
  .get(validateRequest(cityDTO.getCitiesList), cityController.getCitiesList);

export default cityRoutes;
