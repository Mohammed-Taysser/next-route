import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';

import responseService from '@/shared/services/response.service';
import { TypedAuthenticatedRequest } from '@/types/express';
import type { HubDTO } from './hub.type';
import hubService from './hub.service';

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

  const hub = await hubService.getHubByIdOrThrow(params.hubId);

  responseService.success(response, {
    message: 'Hub fetched successfully',
    data: hub,
  });
}

async function createHub(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<HubDTO['createHub']>;

  const body = request.parsedBody;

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

  const updatedHub = await hubService.updateHub({ id: params.hubId, data: body });

  responseService.success(response, {
    message: 'Hub updated successfully',
    data: updatedHub,
  });
}

async function deleteHub(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<HubDTO['getHubById']>;

  const { parsedParams: params } = request;

  const deletedHub = await hubService.deleteHub({ id: params.hubId });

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
