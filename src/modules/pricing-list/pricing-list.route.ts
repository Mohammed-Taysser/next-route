import { Router } from 'express';

import authenticateMiddleware from '@/shared/middleware/authenticate.middleware';
import validateRequest from '@/shared/middleware/validate-request.middleware';
import pricingListController from './pricing-list.controller';
import pricingListDTO from './pricing-list.dto';

const pricingListRoutes = Router();

// Make All Endpoints Private
pricingListRoutes.use(authenticateMiddleware);

pricingListRoutes
  .route('/')
  .get(validateRequest(pricingListDTO.getPricingListsList), pricingListController.getPricingLists)
  .post(validateRequest(pricingListDTO.createPricingList), pricingListController.createPricingList);

pricingListRoutes
  .route('/basic')
  .get(
    validateRequest(pricingListDTO.getPricingListsList),
    pricingListController.getPricingListsList
  );

pricingListRoutes
  .route('/:pricingListId/zones')
  .get(
    validateRequest(pricingListDTO.getPricingListById),
    pricingListController.getPricingListZones
  );

pricingListRoutes
  .route('/:pricingListId')
  .get(validateRequest(pricingListDTO.getPricingListById), pricingListController.getPricingListById)
  .patch(validateRequest(pricingListDTO.updatePricingList), pricingListController.updatePricingList)
  .delete(
    validateRequest(pricingListDTO.getPricingListById),
    pricingListController.deletePricingList
  );

export default pricingListRoutes;
