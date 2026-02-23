import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';

import responseService from '@/shared/services/response.service';
import { TypedAuthenticatedRequest } from '@/types/express';
import type { StoreExceptionReasonDTO } from './store-exception-reason.type';
import storeExceptionReasonService from './store-exception-reason.service';

async function getStoreExceptionReasons(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<
    StoreExceptionReasonDTO['getStoreExceptionReasonsList']
  >;
  const query = request.parsedQuery;

  const { limit, page } = query;

  const [reasons, total] = await storeExceptionReasonService.getStoreExceptionReasonList({
    page,
    limit,
    filters: query,
  });

  responseService.paginated(response, {
    message: 'Store exception reasons fetched successfully',
    data: reasons,
    metadata: {
      total,
      page,
      limit,
    },
  });
}

async function getStoreExceptionReasonsList(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<
    StoreExceptionReasonDTO['getStoreExceptionReasonsList']
  >;

  const reasons = await storeExceptionReasonService.getStoreExceptionReasonBasicList(
    request.parsedQuery
  );

  responseService.success(response, {
    message: 'Store exception reasons fetched successfully',
    data: reasons,
  });
}

async function getStoreExceptionReasonById(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<
    StoreExceptionReasonDTO['getStoreExceptionReasonById']
  >;

  const { parsedParams: params } = request;

  const reason = await storeExceptionReasonService.getStoreExceptionReasonByIdOrThrow(
    params.storeExceptionReasonId
  );

  responseService.success(response, {
    message: 'Store exception reason fetched successfully',
    data: reason,
  });
}

async function createStoreExceptionReason(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<
    StoreExceptionReasonDTO['createStoreExceptionReason']
  >;

  const body = request.parsedBody;

  const reason = await storeExceptionReasonService.createStoreExceptionReason(body);

  responseService.success(response, {
    message: 'Store exception reason created successfully',
    data: reason,
    statusCode: StatusCodes.CREATED,
  });
}

async function updateStoreExceptionReason(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<
    StoreExceptionReasonDTO['updateStoreExceptionReason']
  >;

  const { parsedBody: body, parsedParams: params } = request;

  const updatedReason = await storeExceptionReasonService.updateStoreExceptionReason({
    id: params.storeExceptionReasonId,
    data: body,
  });

  responseService.success(response, {
    message: 'Store exception reason updated successfully',
    data: updatedReason,
  });
}

async function deleteStoreExceptionReason(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<
    StoreExceptionReasonDTO['getStoreExceptionReasonById']
  >;

  const { parsedParams: params } = request;

  const deletedReason = await storeExceptionReasonService.deleteStoreExceptionReason({
    id: params.storeExceptionReasonId,
  });

  responseService.success(response, {
    message: 'Store exception reason deleted successfully',
    data: deletedReason,
  });
}

const storeExceptionReasonController = {
  getStoreExceptionReasons,
  getStoreExceptionReasonsList,
  getStoreExceptionReasonById,
  createStoreExceptionReason,
  updateStoreExceptionReason,
  deleteStoreExceptionReason,
};

export default storeExceptionReasonController;
