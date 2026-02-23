import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';

import { ApiError } from '@/shared/http/apiError.error';
import { errorCodes } from '@/shared/http/errorCodes.constant';
import responseService from '@/shared/services/response.service';
import { TypedAuthenticatedRequest } from '@/types/express';
import type { PricingTemplateDTO } from './pricing-template.dto';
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

  const pricingTemplates = await pricingTemplateService.getPricingTemplateBasicList(request.parsedQuery);

  responseService.success(response, {
    message: 'Pricing templates fetched successfully',
    data: pricingTemplates,
  });
}

async function getPricingTemplateById(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<PricingTemplateDTO['getPricingTemplateById']>;

  const { parsedParams: params } = request;

  const pricingTemplate = await pricingTemplateService.getPricingTemplateById(params.pricingTemplateId);

  if (!pricingTemplate) {
    throw new ApiError(
      errorCodes.pricingTemplate.notFound,
      'Pricing template not found',
      StatusCodes.NOT_FOUND
    );
  }

  responseService.success(response, {
    message: 'Pricing template fetched successfully',
    data: pricingTemplate,
  });
}

async function createPricingTemplate(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<PricingTemplateDTO['createPricingTemplate']>;

  const body = request.parsedBody;

  const hubExists = await pricingTemplateService.validateHubExists(body.hubId);

  if (!hubExists) {
    throw new ApiError(errorCodes.hub.notFound, 'Hub not found', StatusCodes.NOT_FOUND);
  }

  const invalidZoneIds = await pricingTemplateService.validateZonesExist(
    body.zones.map((zone) => zone.zoneId)
  );

  if (invalidZoneIds.length > 0) {
    throw new ApiError(
      errorCodes.zone.notFound,
      `Invalid zone IDs: ${invalidZoneIds.join(' | ')}`,
      StatusCodes.NOT_FOUND
    );
  }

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

  const pricingTemplate = await pricingTemplateService.getPricingTemplateById(params.pricingTemplateId);

  if (!pricingTemplate) {
    throw new ApiError(
      errorCodes.pricingTemplate.notFound,
      'Pricing template not found',
      StatusCodes.NOT_FOUND
    );
  }

  if (body.hubId) {
    const hubExists = await pricingTemplateService.validateHubExists(body.hubId);

    if (!hubExists) {
      throw new ApiError(errorCodes.hub.notFound, 'Hub not found', StatusCodes.NOT_FOUND);
    }
  }

  if (body.zones) {
    const invalidZoneIds = await pricingTemplateService.validateZonesExist(
      body.zones.map((zone) => zone.zoneId)
    );

    if (invalidZoneIds.length > 0) {
      throw new ApiError(
        errorCodes.zone.notFound,
        `Invalid zone IDs: ${invalidZoneIds.join(' | ')}`,
        StatusCodes.NOT_FOUND
      );
    }
  }

  const updatedPricingTemplate = await pricingTemplateService.updatePricingTemplate(
    params.pricingTemplateId,
    body
  );

  responseService.success(response, {
    message: 'Pricing template updated successfully',
    data: updatedPricingTemplate,
  });
}

async function deletePricingTemplate(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<PricingTemplateDTO['getPricingTemplateById']>;

  const { parsedParams: params } = request;

  const pricingTemplate = await pricingTemplateService.getPricingTemplateById(params.pricingTemplateId);

  if (!pricingTemplate) {
    throw new ApiError(
      errorCodes.pricingTemplate.notFound,
      'Pricing template not found',
      StatusCodes.NOT_FOUND
    );
  }

  const deletedPricingTemplate = await pricingTemplateService.deletePricingTemplate(
    params.pricingTemplateId
  );

  responseService.success(response, {
    message: 'Pricing template deleted successfully',
    data: deletedPricingTemplate,
  });
}

async function getPricingTemplateZones(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<PricingTemplateDTO['getPricingTemplateById']>;

  const { parsedParams: params } = request;

  const pricingTemplate = await pricingTemplateService.getPricingTemplateById(params.pricingTemplateId);

  if (!pricingTemplate) {
    throw new ApiError(
      errorCodes.pricingTemplate.notFound,
      'Pricing template not found',
      StatusCodes.NOT_FOUND
    );
  }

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
