import { Router } from 'express';

import authenticateMiddleware from '@/shared/middleware/authenticate.middleware';
import validateRequest from '@/shared/middleware/validate-request.middleware';
import pricingTemplateController from './pricing-template.controller';
import pricingTemplateDTO from './pricing-template.dto';

const pricingTemplateRoutes = Router();

// Make All Endpoints Private
pricingTemplateRoutes.use(authenticateMiddleware);

pricingTemplateRoutes
  .route('/')
  .get(
    validateRequest(pricingTemplateDTO.getPricingTemplatesList),
    pricingTemplateController.getPricingTemplates
  )
  .post(
    validateRequest(pricingTemplateDTO.createPricingTemplate),
    pricingTemplateController.createPricingTemplate
  );

pricingTemplateRoutes
  .route('/basic')
  .get(
    validateRequest(pricingTemplateDTO.getPricingTemplatesList),
    pricingTemplateController.getPricingTemplatesList
  );

pricingTemplateRoutes
  .route('/:pricingTemplateId/zones')
  .get(
    validateRequest(pricingTemplateDTO.getPricingTemplateById),
    pricingTemplateController.getPricingTemplateZones
  );

pricingTemplateRoutes
  .route('/:pricingTemplateId')
  .get(
    validateRequest(pricingTemplateDTO.getPricingTemplateById),
    pricingTemplateController.getPricingTemplateById
  )
  .patch(
    validateRequest(pricingTemplateDTO.updatePricingTemplate),
    pricingTemplateController.updatePricingTemplate
  )
  .delete(
    validateRequest(pricingTemplateDTO.getPricingTemplateById),
    pricingTemplateController.deletePricingTemplate
  );

export default pricingTemplateRoutes;
