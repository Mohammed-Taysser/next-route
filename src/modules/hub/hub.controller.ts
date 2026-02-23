import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';

import { ApiError } from '@/shared/http/apiError.error';
import { errorCodes } from '@/shared/http/errorCodes.constant';
import responseService from '@/shared/services/response.service';
import { TypedAuthenticatedRequest } from '@/types/express';
import type { HubDTO } from './hub.dto';
import hubService from './hub.service';
import zoneService from '../zone/zone.service';

async function getHubs(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<HubDTO['getHubsList']>;
  const query = request.parsedQuery;

  const { limit, page } = query;

  const [hubs, total] = await hubService.getHubList({ page, limit, filters: query });

  responseService.paginated(response, {
    message: 'Hubs fetched successfully',
    data: hubs,
    metadata: {
      total: total,
      page: page,
      limit: limit,
    },
  });
}

async function getHubsList(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<HubDTO['getHubsList']>;

  const hubs = await hubService.getHubBasicList(request.parsedQuery);

  responseService.success(response, {
    message: 'Hubs fetched successfully',
    data: hubs,
  });
}

async function getHubById(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<HubDTO['getHubById']>;

  const { parsedParams: params } = request;

  const hub = await hubService.getHubById(params.hubId);

  if (!hub) {
    throw new ApiError(errorCodes.auth.hubNotFound, 'Hub not found', StatusCodes.NOT_FOUND);
  }

  responseService.success(response, {
    message: 'Hub fetched successfully',
    data: hub,
  });
}

async function createHub(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<HubDTO['createHub']>;

  const body = request.parsedBody;

  await hubService.validateZonesExist(body.servedZoneIds);

  const zone = await zoneService.getZoneById(body.zoneId);

  if (!zone) {
    throw new ApiError(errorCodes.zone.notFound, 'Zone not found', StatusCodes.NOT_FOUND);
  }

  const hub = await hubService.createHub(body);

  responseService.success(response, {
    message: 'Hub created successfully',
    data: hub,
    statusCode: StatusCodes.CREATED,
  });
}

async function updateHub(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<HubDTO['updateHub']>;

  const { parsedBody: body, parsedParams: params } = request;

  if (body.servedZoneIds) {
    await hubService.validateZonesExist(body.servedZoneIds);
  }

  if (body.zoneId) {
    const zone = await zoneService.getZoneById(body.zoneId);

    if (!zone) {
      throw new ApiError(errorCodes.zone.notFound, 'Zone not found', StatusCodes.NOT_FOUND);
    }
  }

  const updatedHub = await hubService.updateHub(params.hubId, body);

  responseService.success(response, {
    message: 'Hub updated successfully',
    data: updatedHub,
  });
}

async function deleteHub(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<HubDTO['getHubById']>;

  const { parsedParams: params } = request;

  const hub = await hubService.getHubById(params.hubId);

  if (!hub) {
    throw new ApiError(errorCodes.auth.hubNotFound, 'Hub not found', StatusCodes.NOT_FOUND);
  }

  const deletedHub = await hubService.deleteHub(params.hubId);

  responseService.success(response, {
    message: 'Hub deleted successfully',
    data: deletedHub,
  });
}

const hubController = {
  getHubs,
  getHubsList,
  getHubById,
  createHub,
  updateHub,
  deleteHub,
};

export default hubController;
