import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';

import { ApiError } from '@/shared/http/apiError.error';
import { errorCodes } from '@/shared/http/errorCodes.constant';
import responseService from '@/shared/services/response.service';
import { TypedAuthenticatedRequest } from '@/types/express';
import type { ZoneDTO } from './zone.dto';
import zoneService from './zone.service';

async function getZones(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<ZoneDTO['getZonesList']>;
  const query = request.parsedQuery;

  const { limit, page } = query;

  const [zones, total] = await zoneService.getZoneList({ page, limit, filters: query });

  responseService.paginated(response, {
    message: 'Zones fetched successfully',
    data: zones,
    metadata: {
      total: total,
      page: page,
      limit: limit,
    },
  });
}

async function getZonesList(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<ZoneDTO['getZonesList']>;

  const zones = await zoneService.getZoneBasicList(request.parsedQuery);

  responseService.success(response, {
    message: 'Zones fetched successfully',
    data: zones,
  });
}

async function getZoneById(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<ZoneDTO['getZoneById']>;

  const { parsedParams: params } = request;

  const zone = await zoneService.getZoneById(params.zoneId);

  if (!zone) {
    throw new ApiError(errorCodes.zone.notFound, 'Zone not found', StatusCodes.NOT_FOUND);
  }

  responseService.success(response, {
    message: 'Zone fetched successfully',
    data: zone,
  });
}

async function createZone(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<ZoneDTO['createZone']>;

  const body = request.parsedBody;

  const zone = await zoneService.createZone(body);

  responseService.success(response, {
    message: 'Zone created successfully',
    data: zone,
    statusCode: StatusCodes.CREATED,
  });
}

async function updateZone(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<ZoneDTO['updateZone']>;

  const { parsedBody: body, parsedParams: params } = request;

  const zone = await zoneService.getZoneById(params.zoneId);

  if (!zone) {
    throw new ApiError(errorCodes.zone.notFound, 'Zone not found', StatusCodes.NOT_FOUND);
  }

  const updatedZone = await zoneService.updateZone(params.zoneId, body);

  responseService.success(response, {
    message: 'Zone updated successfully',
    data: updatedZone,
  });
}

async function deleteZone(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<ZoneDTO['getZoneById']>;

  const { parsedParams: params } = request;

  const zone = await zoneService.getZoneById(params.zoneId);

  if (!zone) {
    throw new ApiError(errorCodes.zone.notFound, 'Zone not found', StatusCodes.NOT_FOUND);
  }

  const deletedZone = await zoneService.deleteZone(params.zoneId);

  responseService.success(response, {
    message: 'Zone deleted successfully',
    data: deletedZone,
  });
}

const zoneController = {
  getZones,
  getZonesList,
  getZoneById,
  createZone,
  updateZone,
  deleteZone,
};

export default zoneController;
