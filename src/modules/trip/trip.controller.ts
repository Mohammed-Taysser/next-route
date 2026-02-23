import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';

import { ApiError } from '@/shared/http/apiError.error';
import { errorCodes } from '@/shared/http/errorCodes.constant';
import responseService from '@/shared/services/response.service';
import { TypedAuthenticatedRequest } from '@/types/express';
import type { TripDTO } from './trip.dto';
import tripService from './trip.service';

async function getTrips(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<TripDTO['getTripsList']>;
  const query = request.parsedQuery;

  const { limit, page } = query;

  const [trips, total] = await tripService.getTripList({ page, limit, filters: query });

  responseService.paginated(response, {
    message: 'Trips fetched successfully',
    data: trips,
    metadata: {
      total: total,
      page: page,
      limit: limit,
    },
  });
}

async function getTripsList(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<TripDTO['getTripsList']>;

  const trips = await tripService.getTripBasicList(request.parsedQuery);

  responseService.success(response, {
    message: 'Trips fetched successfully',
    data: trips,
  });
}

async function getTripById(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<TripDTO['getTripById']>;

  const { parsedParams: params } = request;

  const trip = await tripService.getTripById(params.tripId);

  if (!trip) {
    throw new ApiError(errorCodes.trip.notFound, 'Trip not found', StatusCodes.NOT_FOUND);
  }

  responseService.success(response, {
    message: 'Trip fetched successfully',
    data: trip,
  });
}

async function deleteTrip(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<TripDTO['getTripById']>;

  const { parsedParams: params } = request;

  const trip = await tripService.getTripById(params.tripId);

  if (!trip) {
    throw new ApiError(errorCodes.trip.notFound, 'Trip not found', StatusCodes.NOT_FOUND);
  }

  const deletedTrip = await tripService.deleteTrip(params.tripId);

  responseService.success(response, {
    message: 'Trip deleted successfully',
    data: deletedTrip,
  });
}

async function getTripOrders(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<TripDTO['getTripById']>;

  const { parsedParams: params } = request;

  const orders = await tripService.getTripOrders(params.tripId);

  responseService.success(response, {
    message: 'Trip orders fetched successfully',
    data: orders,
  });
}

async function getTripRoutes(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<TripDTO['getTripById']>;

  const { parsedParams: params } = request;

  const routes = await tripService.getTripRoutes(params.tripId);

  responseService.success(response, {
    message: 'Trip routes fetched successfully',
    data: routes,
  });
}

const tripController = {
  getTrips,
  getTripsList,
  getTripById,
  deleteTrip,
  getTripOrders,
  getTripRoutes,
};

export default tripController;
