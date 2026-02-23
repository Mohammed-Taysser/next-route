import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';

import responseService from '@/shared/services/response.service';
import { TypedAuthenticatedRequest } from '@/types/express';
import type { RiderDTO } from './rider.type';
import riderService from './rider.service';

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

  const rider = await riderService.getRiderByIdOrThrow(params.riderId);

  responseService.success(response, {
    message: 'Rider fetched successfully',
    data: rider,
  });
}

async function createRider(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<RiderDTO['createRider']>;

  const body = request.parsedBody;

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

  const updatedRider = await riderService.updateRider({ id: params.riderId, data: body });

  responseService.success(response, {
    message: 'Rider updated successfully',
    data: updatedRider,
  });
}

async function deleteRider(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<RiderDTO['getRiderById']>;

  const { parsedParams: params } = request;

  const deletedRider = await riderService.deleteRider({ id: params.riderId });

  responseService.success(response, {
    message: 'Rider deleted successfully',
    data: deletedRider,
  });
}

async function getRiderShifts(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<RiderDTO['getRiderShiftsList']>;
  const { parsedParams: params, parsedQuery: query } = request;
  const { page, limit } = query;

  const [shifts, total] = await riderService.getRiderShiftList({
    riderId: params.riderId,
    page,
    limit,
    filters: query,
  });

  responseService.paginated(response, {
    message: 'Rider shifts fetched successfully',
    data: shifts,
    metadata: {
      total,
      page,
      limit,
    },
  });
}

async function getRiderShiftById(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<RiderDTO['getRiderShiftById']>;
  const { parsedParams: params } = request;

  const shift = await riderService.getRiderShiftByIdOrThrow(params.riderId, params.riderShiftId);

  responseService.success(response, {
    message: 'Rider shift fetched successfully',
    data: shift,
  });
}

async function createRiderShift(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<RiderDTO['createRiderShift']>;
  const { parsedParams: params, parsedBody: body } = request;

  const shift = await riderService.createRiderShift({
    riderId: params.riderId,
    data: body,
  });

  responseService.success(response, {
    message: 'Rider shift created successfully',
    data: shift,
    statusCode: StatusCodes.CREATED,
  });
}

async function updateRiderShift(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<RiderDTO['updateRiderShift']>;
  const { parsedParams: params, parsedBody: body } = request;

  const shift = await riderService.updateRiderShift({
    riderId: params.riderId,
    riderShiftId: params.riderShiftId,
    data: body,
  });

  responseService.success(response, {
    message: 'Rider shift updated successfully',
    data: shift,
  });
}

async function deleteRiderShift(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<RiderDTO['getRiderShiftById']>;
  const { parsedParams: params } = request;

  const shift = await riderService.deleteRiderShift({
    riderId: params.riderId,
    riderShiftId: params.riderShiftId,
  });

  responseService.success(response, {
    message: 'Rider shift deleted successfully',
    data: shift,
  });
}

async function getRiderShiftOvertimes(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<RiderDTO['getRiderShiftOvertimesList']>;
  const { parsedParams: params, parsedQuery: query } = request;
  const { page, limit } = query;

  const [overtimes, total] = await riderService.getRiderShiftOvertimeList({
    riderId: params.riderId,
    riderShiftId: params.riderShiftId,
    page,
    limit,
    filters: query,
  });

  responseService.paginated(response, {
    message: 'Rider shift overtimes fetched successfully',
    data: overtimes,
    metadata: {
      total,
      page,
      limit,
    },
  });
}

async function getRiderShiftOvertimeById(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<RiderDTO['getRiderShiftOvertimeById']>;
  const { parsedParams: params } = request;

  const overtime = await riderService.getRiderShiftOvertimeByIdOrThrow(
    params.riderId,
    params.riderShiftId,
    params.riderShiftOvertimeId
  );

  responseService.success(response, {
    message: 'Rider shift overtime fetched successfully',
    data: overtime,
  });
}

async function createRiderShiftOvertime(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<RiderDTO['createRiderShiftOvertime']>;
  const { parsedParams: params, parsedBody: body } = request;

  const overtime = await riderService.createRiderShiftOvertime({
    riderId: params.riderId,
    riderShiftId: params.riderShiftId,
    data: body,
  });

  responseService.success(response, {
    message: 'Rider shift overtime created successfully',
    data: overtime,
    statusCode: StatusCodes.CREATED,
  });
}

async function updateRiderShiftOvertime(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<RiderDTO['updateRiderShiftOvertime']>;
  const { parsedParams: params, parsedBody: body } = request;

  const overtime = await riderService.updateRiderShiftOvertime({
    riderId: params.riderId,
    riderShiftId: params.riderShiftId,
    riderShiftOvertimeId: params.riderShiftOvertimeId,
    data: body,
  });

  responseService.success(response, {
    message: 'Rider shift overtime updated successfully',
    data: overtime,
  });
}

async function deleteRiderShiftOvertime(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<RiderDTO['getRiderShiftOvertimeById']>;
  const { parsedParams: params } = request;

  const overtime = await riderService.deleteRiderShiftOvertime({
    riderId: params.riderId,
    riderShiftId: params.riderShiftId,
    riderShiftOvertimeId: params.riderShiftOvertimeId,
  });

  responseService.success(response, {
    message: 'Rider shift overtime deleted successfully',
    data: overtime,
  });
}

async function getRiderShiftBreaks(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<RiderDTO['getRiderShiftBreaksList']>;
  const { parsedParams: params, parsedQuery: query } = request;
  const { page, limit } = query;

  const [breaks, total] = await riderService.getRiderShiftBreakList({
    riderId: params.riderId,
    riderShiftId: params.riderShiftId,
    page,
    limit,
    filters: query,
  });

  responseService.paginated(response, {
    message: 'Rider shift breaks fetched successfully',
    data: breaks,
    metadata: {
      total,
      page,
      limit,
    },
  });
}

async function getRiderShiftBreakById(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<RiderDTO['getRiderShiftBreakById']>;
  const { parsedParams: params } = request;

  const shiftBreak = await riderService.getRiderShiftBreakByIdOrThrow(
    params.riderId,
    params.riderShiftId,
    params.riderShiftBreakId
  );

  responseService.success(response, {
    message: 'Rider shift break fetched successfully',
    data: shiftBreak,
  });
}

async function createRiderShiftBreak(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<RiderDTO['createRiderShiftBreak']>;
  const { parsedParams: params, parsedBody: body } = request;

  const shiftBreak = await riderService.createRiderShiftBreak({
    riderId: params.riderId,
    riderShiftId: params.riderShiftId,
    data: body,
  });

  responseService.success(response, {
    message: 'Rider shift break created successfully',
    data: shiftBreak,
    statusCode: StatusCodes.CREATED,
  });
}

async function updateRiderShiftBreak(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<RiderDTO['updateRiderShiftBreak']>;
  const { parsedParams: params, parsedBody: body } = request;

  const shiftBreak = await riderService.updateRiderShiftBreak({
    riderId: params.riderId,
    riderShiftId: params.riderShiftId,
    riderShiftBreakId: params.riderShiftBreakId,
    data: body,
  });

  responseService.success(response, {
    message: 'Rider shift break updated successfully',
    data: shiftBreak,
  });
}

async function deleteRiderShiftBreak(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<RiderDTO['getRiderShiftBreakById']>;
  const { parsedParams: params } = request;

  const shiftBreak = await riderService.deleteRiderShiftBreak({
    riderId: params.riderId,
    riderShiftId: params.riderShiftId,
    riderShiftBreakId: params.riderShiftBreakId,
  });

  responseService.success(response, {
    message: 'Rider shift break deleted successfully',
    data: shiftBreak,
  });
}

const riderController = {
  getRiders,
  getRidersList,
  getRiderById,
  createRider,
  updateRider,
  deleteRider,
  getRiderShifts,
  getRiderShiftById,
  createRiderShift,
  updateRiderShift,
  deleteRiderShift,
  getRiderShiftOvertimes,
  getRiderShiftOvertimeById,
  createRiderShiftOvertime,
  updateRiderShiftOvertime,
  deleteRiderShiftOvertime,
  getRiderShiftBreaks,
  getRiderShiftBreakById,
  createRiderShiftBreak,
  updateRiderShiftBreak,
  deleteRiderShiftBreak,
};

export default riderController;
