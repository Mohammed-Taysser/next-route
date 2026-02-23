import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';

import { ApiError } from '@/shared/http/apiError.error';
import { errorCodes } from '@/shared/http/errorCodes.constant';
import responseService from '@/shared/services/response.service';
import { TypedAuthenticatedRequest } from '@/types/express';
import type { CityDTO } from './city.dto';
import cityService from './city.service';

async function getCities(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<CityDTO['getCitiesList']>;
  const query = request.parsedQuery;

  const { limit, page } = query;

  const [cities, total] = await cityService.getCityList({ page, limit, filters: query });

  responseService.paginated(response, {
    message: 'Cities fetched successfully',
    data: cities,
    metadata: {
      total: total,
      page: page,
      limit: limit,
    },
  });
}

async function getCitiesList(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<CityDTO['getCitiesList']>;

  const cities = await cityService.getCityBasicList(request.parsedQuery);

  responseService.success(response, {
    message: 'Cities fetched successfully',
    data: cities,
  });
}

async function getCityById(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<CityDTO['getCityById']>;

  const { parsedParams: params } = request;

  const city = await cityService.getCityById(params.cityId);

  if (!city) {
    throw new ApiError(errorCodes.city.notFound, 'City not found', StatusCodes.NOT_FOUND);
  }

  responseService.success(response, {
    message: 'City fetched successfully',
    data: city,
  });
}

async function createCity(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<CityDTO['createCity']>;

  const body = request.parsedBody;

  const city = await cityService.createCity(body);

  responseService.success(response, {
    message: 'City created successfully',
    data: city,
    statusCode: StatusCodes.CREATED,
  });
}

async function updateCity(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<CityDTO['updateCity']>;

  const { parsedBody: body, parsedParams: params } = request;

  const city = await cityService.getCityById(params.cityId);

  if (!city) {
    throw new ApiError(errorCodes.city.notFound, 'City not found', StatusCodes.NOT_FOUND);
  }

  const updatedCity = await cityService.updateCity(params.cityId, body);

  responseService.success(response, {
    message: 'City updated successfully',
    data: updatedCity,
  });
}

async function deleteCity(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<CityDTO['getCityById']>;

  const { parsedParams: params } = request;

  const city = await cityService.getCityById(params.cityId);

  if (!city) {
    throw new ApiError(errorCodes.city.notFound, 'City not found', StatusCodes.NOT_FOUND);
  }

  const deletedCity = await cityService.deleteCity(params.cityId);

  responseService.success(response, {
    message: 'City deleted successfully',
    data: deletedCity,
  });
}

const cityController = {
  getCities,
  getCitiesList,
  getCityById,
  createCity,
  updateCity,
  deleteCity,
};

export default cityController;
