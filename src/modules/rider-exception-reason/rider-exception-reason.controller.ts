import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';

import responseService from '@/shared/services/response.service';
import { TypedAuthenticatedRequest } from '@/types/express';
import type { RiderExceptionReasonDTO } from './rider-exception-reason.type';
import riderExceptionReasonService from './rider-exception-reason.service';

async function getRiderExceptionReasons(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<
    RiderExceptionReasonDTO['getRiderExceptionReasonsList']
  >;
  const query = request.parsedQuery;

  const { limit, page } = query;

  const [reasons, total] = await riderExceptionReasonService.getRiderExceptionReasonList({
    page,
    limit,
    filters: query,
  });

  responseService.paginated(response, {
    message: 'Rider exception reasons fetched successfully',
    data: reasons,
    metadata: {
      total,
      page,
      limit,
    },
  });
}

async function getRiderExceptionReasonsList(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<
    RiderExceptionReasonDTO['getRiderExceptionReasonsList']
  >;

  const reasons = await riderExceptionReasonService.getRiderExceptionReasonBasicList(
    request.parsedQuery
  );

  responseService.success(response, {
    message: 'Rider exception reasons fetched successfully',
    data: reasons,
  });
}

async function getRiderExceptionReasonById(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<
    RiderExceptionReasonDTO['getRiderExceptionReasonById']
  >;

  const { parsedParams: params } = request;

  const reason = await riderExceptionReasonService.getRiderExceptionReasonByIdOrThrow(
    params.riderExceptionReasonId
  );

  responseService.success(response, {
    message: 'Rider exception reason fetched successfully',
    data: reason,
  });
}

async function createRiderExceptionReason(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<
    RiderExceptionReasonDTO['createRiderExceptionReason']
  >;

  const body = request.parsedBody;

  const reason = await riderExceptionReasonService.createRiderExceptionReason(body);

  responseService.success(response, {
    message: 'Rider exception reason created successfully',
    data: reason,
    statusCode: StatusCodes.CREATED,
  });
}

async function updateRiderExceptionReason(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<
    RiderExceptionReasonDTO['updateRiderExceptionReason']
  >;

  const { parsedBody: body, parsedParams: params } = request;

  const updatedReason = await riderExceptionReasonService.updateRiderExceptionReason({
    id: params.riderExceptionReasonId,
    data: body,
  });

  responseService.success(response, {
    message: 'Rider exception reason updated successfully',
    data: updatedReason,
  });
}

async function deleteRiderExceptionReason(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<
    RiderExceptionReasonDTO['getRiderExceptionReasonById']
  >;

  const { parsedParams: params } = request;

  const deletedReason = await riderExceptionReasonService.deleteRiderExceptionReason({
    id: params.riderExceptionReasonId,
  });

  responseService.success(response, {
    message: 'Rider exception reason deleted successfully',
    data: deletedReason,
  });
}

const riderExceptionReasonController = {
  getRiderExceptionReasons,
  getRiderExceptionReasonsList,
  getRiderExceptionReasonById,
  createRiderExceptionReason,
  updateRiderExceptionReason,
  deleteRiderExceptionReason,
};

export default riderExceptionReasonController;
