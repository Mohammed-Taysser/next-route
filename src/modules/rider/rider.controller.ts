import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';

import { ApiError } from '@/shared/http/apiError.error';
import { errorCodes } from '@/shared/http/errorCodes.constant';
import responseService from '@/shared/services/response.service';
import { TypedAuthenticatedRequest } from '@/types/express';
import type { RiderDTO } from './rider.dto';
import riderService from './rider.service';
import hubService from '../hub/hub.service';

async function getRiders(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<RiderDTO['getRidersList']>;
  const query = request.parsedQuery;

  const { limit, page } = query;

  const [riders, total] = await riderService.getRiderList({ page, limit, filters: query });

  responseService.paginated(response, {
    message: 'Riders fetched successfully',
    data: riders,
    metadata: {
      total: total,
      page: page,
      limit: limit,
    },
  });
}

async function getRidersList(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<RiderDTO['getRidersList']>;

  const riders = await riderService.getRiderBasicList(request.parsedQuery);

  responseService.success(response, {
    message: 'Riders fetched successfully',
    data: riders,
  });
}

async function getRiderById(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<RiderDTO['getRiderById']>;

  const { parsedParams: params } = request;

  const rider = await riderService.getRiderById(params.riderId);

  if (!rider) {
    throw new ApiError(errorCodes.auth.riderNotFound, 'Rider not found', StatusCodes.NOT_FOUND);
  }

  responseService.success(response, {
    message: 'Rider fetched successfully',
    data: rider,
  });
}

async function createRider(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<RiderDTO['createRider']>;

  const body = request.parsedBody;

  const hub = await hubService.getHubById(body.hubId);

  if (!hub) {
    throw new ApiError(errorCodes.auth.hubNotFound, 'Hub not found', StatusCodes.NOT_FOUND);
  }

  const rider = await riderService.createRider(body);

  responseService.success(response, {
    message: 'Rider created successfully',
    data: rider,
    statusCode: StatusCodes.CREATED,
  });
}

async function updateRider(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<RiderDTO['updateRider']>;

  const { parsedBody: body, parsedParams: params } = request;

  const rider = await riderService.getRiderById(params.riderId);

  if (!rider) {
    throw new ApiError(errorCodes.auth.riderNotFound, 'Rider not found', StatusCodes.NOT_FOUND);
  }

  if (body.hubId) {
    const hub = await hubService.getHubById(body.hubId);

    if (!hub) {
      throw new ApiError(errorCodes.auth.hubNotFound, 'Hub not found', StatusCodes.NOT_FOUND);
    }
  }

  const updatedRider = await riderService.updateRider(params.riderId, body);

  responseService.success(response, {
    message: 'Rider updated successfully',
    data: updatedRider,
  });
}

async function deleteRider(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<RiderDTO['getRiderById']>;

  const { parsedParams: params } = request;

  const rider = await riderService.getRiderById(params.riderId);

  if (!rider) {
    throw new ApiError(errorCodes.auth.riderNotFound, 'Rider not found', StatusCodes.NOT_FOUND);
  }

  const deletedRider = await riderService.deleteRider(params.riderId);

  responseService.success(response, {
    message: 'Rider deleted successfully',
    data: deletedRider,
  });
}

const riderController = {
  getRiders,
  getRidersList,
  getRiderById,
  createRider,
  updateRider,
  deleteRider,
};

export default riderController;
