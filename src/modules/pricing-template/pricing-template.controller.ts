import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';

import responseService from '@/shared/services/response.service';
import { TypedAuthenticatedRequest } from '@/types/express';
import type { PricingTemplateDTO } from './pricing-template.type';
import pricingTemplateService from './pricing-template.service';

async function getPricingTemplates(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<PricingTemplateDTO['getPricingTemplatesList']>;
  const query = request.parsedQuery;

  const { limit, page } = query;

  const [pricingTemplates, total] = await pricingTemplateService.getPricingTemplateList({
    page,
    limit,
    filters: query,
  });

  responseService.paginated(response, {
    message: 'Pricing templates fetched successfully',
    data: pricingTemplates,
    metadata: {
      total,
      page,
      limit,
    },
  });
}

async function getPricingTemplatesList(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<PricingTemplateDTO['getPricingTemplatesList']>;

  const pricingTemplates = await pricingTemplateService.getPricingTemplateBasicList(
    request.parsedQuery
  );

  responseService.success(response, {
    message: 'Pricing templates fetched successfully',
    data: pricingTemplates,
  });
}

async function getPricingTemplateById(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<PricingTemplateDTO['getPricingTemplateById']>;

  const { parsedParams: params } = request;

  const pricingTemplate = await pricingTemplateService.getPricingTemplateByIdOrThrow(
    params.pricingTemplateId
  );

  responseService.success(response, {
    message: 'Pricing template fetched successfully',
    data: pricingTemplate,
  });
}

async function createPricingTemplate(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<PricingTemplateDTO['createPricingTemplate']>;

  const body = request.parsedBody;

  const pricingTemplate = await pricingTemplateService.createPricingTemplate(body);

  responseService.success(response, {
    message: 'Pricing template created successfully',
    data: pricingTemplate,
    statusCode: StatusCodes.CREATED,
  });
}

async function updatePricingTemplate(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<PricingTemplateDTO['updatePricingTemplate']>;

  const { parsedBody: body, parsedParams: params } = request;

  const updatedPricingTemplate = await pricingTemplateService.updatePricingTemplate({
    id: params.pricingTemplateId,
    data: body,
  });

  responseService.success(response, {
    message: 'Pricing template updated successfully',
    data: updatedPricingTemplate,
  });
}

async function deletePricingTemplate(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<PricingTemplateDTO['getPricingTemplateById']>;

  const { parsedParams: params } = request;

  const deletedPricingTemplate = await pricingTemplateService.deletePricingTemplate({
    id: params.pricingTemplateId,
  });

  responseService.success(response, {
    message: 'Pricing template deleted successfully',
    data: deletedPricingTemplate,
  });
}

async function getPricingTemplateZones(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<PricingTemplateDTO['getPricingTemplateById']>;

  const { parsedParams: params } = request;

  const pricingTemplateZones = await pricingTemplateService.getPricingTemplateZones(
    params.pricingTemplateId
  );

  responseService.success(response, {
    message: 'Pricing template zones fetched successfully',
    data: pricingTemplateZones,
  });
}

const pricingTemplateController = {
  getPricingTemplates,
  getPricingTemplatesList,
  getPricingTemplateById,
  createPricingTemplate,
  updatePricingTemplate,
  deletePricingTemplate,
  getPricingTemplateZones,
};

export default pricingTemplateController;
