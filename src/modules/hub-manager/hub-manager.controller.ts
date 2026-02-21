import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';

import { ApiError } from '@/shared/http/apiError.error';
import { errorCodes } from '@/shared/http/errorCodes.constant';
import responseService from '@/shared/services/response.service';
import { TypedAuthenticatedRequest } from '@/types/express';
import type { HubManagerDTO } from './hub-manager.dto';
import hubManagerService from './hub-manager.service';

async function getHubManagers(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<HubManagerDTO['getHubManagersList']>;
  const query = request.parsedQuery;

  const { limit, page } = query;

  const [hubManagers, total] = await hubManagerService.getHubManagerList({
    page,
    limit,
    filters: query,
  });

  responseService.paginated(response, {
    message: 'HubManagers fetched successfully',
    data: hubManagers,
    metadata: {
      total: total,
      page: page,
      limit: limit,
    },
  });
}

async function getHubManagersList(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<HubManagerDTO['getHubManagersList']>;

  const hubManagers = await hubManagerService.getHubManagerBasicList(request.parsedQuery);

  responseService.success(response, {
    message: 'HubManagers fetched successfully',
    data: hubManagers,
  });
}

async function getHubManagerById(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<HubManagerDTO['getHubManagerById']>;

  const { parsedParams: params } = request;

  const hubManager = await hubManagerService.getHubManagerById(params.hubManagerId);

  if (!hubManager) {
    throw new ApiError(
      errorCodes.auth.hubManagerNotFound,
      'HubManager not found',
      StatusCodes.NOT_FOUND
    );
  }

  responseService.success(response, {
    message: 'HubManager fetched successfully',
    data: hubManager,
  });
}

async function createHubManager(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<HubManagerDTO['createHubManager']>;

  const body = request.parsedBody;

  await hubManagerService.validateHubsExist(body.hubIds);

  const hubManager = await hubManagerService.createHubManager(body);

  responseService.success(response, {
    message: 'HubManager created successfully',
    data: hubManager,
    statusCode: StatusCodes.CREATED,
  });
}

async function updateHubManager(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<HubManagerDTO['updateHubManager']>;

  const { parsedBody: body, parsedParams: params } = request;

  const hubManager = await hubManagerService.getHubManagerById(params.hubManagerId);

  if (!hubManager) {
    throw new ApiError(
      errorCodes.auth.hubManagerNotFound,
      'HubManager not found',
      StatusCodes.NOT_FOUND
    );
  }

  await hubManagerService.validateHubsExist(body.hubIds);

  const updatedHubManager = await hubManagerService.updateHubManager(params.hubManagerId, body);

  responseService.success(response, {
    message: 'HubManager updated successfully',
    data: updatedHubManager,
  });
}

async function deleteHubManager(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<HubManagerDTO['getHubManagerById']>;

  const { parsedParams: params } = request;

  const hubManager = await hubManagerService.getHubManagerById(params.hubManagerId);

  if (!hubManager) {
    throw new ApiError(
      errorCodes.auth.hubManagerNotFound,
      'HubManager not found',
      StatusCodes.NOT_FOUND
    );
  }

  const deletedHubManager = await hubManagerService.deleteHubManager(params.hubManagerId);

  responseService.success(response, {
    message: 'HubManager deleted successfully',
    data: deletedHubManager,
  });
}

const hubManagerController = {
  getHubManagers,
  getHubManagersList,
  getHubManagerById,
  createHubManager,
  updateHubManager,
  deleteHubManager,
};

export default hubManagerController;
