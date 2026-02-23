import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';

import { ApiError } from '@/shared/http/apiError.error';
import { errorCodes } from '@/shared/http/errorCodes.constant';
import responseService from '@/shared/services/response.service';
import { TypedAuthenticatedRequest } from '@/types/express';
import type { DispatchRequestDTO } from './dispatch-request.dto';
import dispatchRequestService from './dispatch-request.service';

async function getDispatchRequests(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<DispatchRequestDTO['getDispatchRequestsList']>;
  const query = request.parsedQuery;

  const { limit, page } = query;

  const [dispatchRequests, total] = await dispatchRequestService.getDispatchRequestList({
    page,
    limit,
    filters: query,
  });

  responseService.paginated(response, {
    message: 'Dispatch requests fetched successfully',
    data: dispatchRequests,
    metadata: {
      total: total,
      page: page,
      limit: limit,
    },
  });
}

async function getDispatchRequestsList(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<DispatchRequestDTO['getDispatchRequestsList']>;

  const dispatchRequests = await dispatchRequestService.getDispatchRequestBasicList(
    request.parsedQuery
  );

  responseService.success(response, {
    message: 'Dispatch requests fetched successfully',
    data: dispatchRequests,
  });
}

async function getDispatchRequestById(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<DispatchRequestDTO['getDispatchRequestById']>;

  const { parsedParams: params } = request;

  const dispatchRequest = await dispatchRequestService.getDispatchRequestById(
    params.dispatchRequestId
  );

  if (!dispatchRequest) {
    throw new ApiError(
      errorCodes.dispatchRequest.notFound,
      'Dispatch request not found',
      StatusCodes.NOT_FOUND
    );
  }

  responseService.success(response, {
    message: 'Dispatch request fetched successfully',
    data: dispatchRequest,
  });
}

async function deleteDispatchRequest(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<DispatchRequestDTO['getDispatchRequestById']>;

  const { parsedParams: params } = request;

  const dispatchRequest = await dispatchRequestService.getDispatchRequestById(
    params.dispatchRequestId
  );

  if (!dispatchRequest) {
    throw new ApiError(
      errorCodes.dispatchRequest.notFound,
      'Dispatch request not found',
      StatusCodes.NOT_FOUND
    );
  }

  const deletedDispatchRequest = await dispatchRequestService.deleteDispatchRequest(
    params.dispatchRequestId
  );

  responseService.success(response, {
    message: 'Dispatch request deleted successfully',
    data: deletedDispatchRequest,
  });
}

async function getDispatchRequestOrders(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<DispatchRequestDTO['getDispatchRequestById']>;

  const { parsedParams: params } = request;

  const orders = await dispatchRequestService.getDispatchRequestOrders(params.dispatchRequestId);

  responseService.success(response, {
    message: 'Dispatch request orders fetched successfully',
    data: orders,
  });
}

async function getDispatchRequestActiveTrip(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<DispatchRequestDTO['getDispatchRequestById']>;

  const { parsedParams: params } = request;

  const trip = await dispatchRequestService.getDispatchRequestActiveTrip(params.dispatchRequestId);

  responseService.success(response, {
    message: 'Dispatch request active trip fetched successfully',
    data: trip,
  });
}

const dispatchRequestController = {
  getDispatchRequests,
  getDispatchRequestsList,
  getDispatchRequestById,
  deleteDispatchRequest,
  getDispatchRequestOrders,
  getDispatchRequestActiveTrip,
};

export default dispatchRequestController;
