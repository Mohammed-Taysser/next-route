import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';

import responseService from '@/shared/services/response.service';
import { TypedAuthenticatedRequest } from '@/types/express';
import type { PricingListDTO } from './pricing-list.type';
import pricingListService from './pricing-list.service';

async function getPricingLists(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<PricingListDTO['getPricingListsList']>;
  const query = request.parsedQuery;

  const { limit, page } = query;

  const [pricingLists, total] = await pricingListService.getPricingListList({
    page,
    limit,
    filters: query,
  });

  responseService.paginated(response, {
    message: 'Pricing lists fetched successfully',
    data: pricingLists,
    metadata: {
      total,
      page,
      limit,
    },
  });
}

async function getPricingListsList(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<PricingListDTO['getPricingListsList']>;

  const pricingLists = await pricingListService.getPricingListBasicList(request.parsedQuery);

  responseService.success(response, {
    message: 'Pricing lists fetched successfully',
    data: pricingLists,
  });
}

async function getPricingListById(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<PricingListDTO['getPricingListById']>;

  const { parsedParams: params } = request;

  const pricingList = await pricingListService.getPricingListByIdOrThrow(params.pricingListId);

  responseService.success(response, {
    message: 'Pricing list fetched successfully',
    data: pricingList,
  });
}

async function createPricingList(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<PricingListDTO['createPricingList']>;

  const body = request.parsedBody;

  const pricingList = await pricingListService.createPricingList(body);

  responseService.success(response, {
    message: 'Pricing list created successfully',
    data: pricingList,
    statusCode: StatusCodes.CREATED,
  });
}

async function updatePricingList(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<PricingListDTO['updatePricingList']>;

  const { parsedBody: body, parsedParams: params } = request;

  const updatedPricingList = await pricingListService.updatePricingList({
    id: params.pricingListId,
    data: body,
  });

  responseService.success(response, {
    message: 'Pricing list updated successfully',
    data: updatedPricingList,
  });
}

async function deletePricingList(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<PricingListDTO['getPricingListById']>;

  const { parsedParams: params } = request;

  const deletedPricingList = await pricingListService.deletePricingList({
    id: params.pricingListId,
  });

  responseService.success(response, {
    message: 'Pricing list deleted successfully',
    data: deletedPricingList,
  });
}

async function getPricingListZones(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<PricingListDTO['getPricingListById']>;

  const { parsedParams: params } = request;

  const pricingListZones = await pricingListService.getPricingListZones(params.pricingListId);

  responseService.success(response, {
    message: 'Pricing list zones fetched successfully',
    data: pricingListZones,
  });
}

const pricingListController = {
  getPricingLists,
  getPricingListsList,
  getPricingListById,
  createPricingList,
  updatePricingList,
  deletePricingList,
  getPricingListZones,
};

export default pricingListController;
