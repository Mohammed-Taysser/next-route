import { Router } from 'express';

import authenticateMiddleware from '@/shared/middleware/authenticate.middleware';
import validateRequest from '@/shared/middleware/validate-request.middleware';
import brandController from './brand.controller';
import brandDTO from './brand.dto';

const brandRoutes = Router();

// Make All Endpoints Private
brandRoutes.use(authenticateMiddleware);

brandRoutes
  .route('/')
  .get(validateRequest(brandDTO.getBrandsList), brandController.getBrands)
  .post(validateRequest(brandDTO.createBrand), brandController.createBrand);

brandRoutes
  .route('/:brandId')
  .get(validateRequest(brandDTO.getBrandById), brandController.getBrandById)
  .patch(validateRequest(brandDTO.updateBrand), brandController.updateBrand)
  .delete(validateRequest(brandDTO.getBrandById), brandController.deleteBrand);

brandRoutes
  .route('/basic')
  .get(validateRequest(brandDTO.getBrandsList), brandController.getBrandsList);

export default brandRoutes;
