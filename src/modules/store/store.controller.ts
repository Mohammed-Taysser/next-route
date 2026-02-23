import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';

import responseService from '@/shared/services/response.service';
import { TypedAuthenticatedRequest } from '@/types/express';
import type { StoreDTO } from './store.type';
import storeService from './store.service';

async function getStores(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<StoreDTO['getStoresList']>;
  const query = request.parsedQuery;

  const { limit, page } = query;

  const [stores, total] = await storeService.getStoreList({ page, limit, filters: query });

  responseService.paginated(response, {
    message: 'Stores fetched successfully',
    data: stores,
    metadata: {
      total: total,
      page: page,
      limit: limit,
    },
  });
}

async function getStoresList(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<StoreDTO['getStoresList']>;

  const stores = await storeService.getStoreBasicList(request.parsedQuery);

  responseService.success(response, {
    message: 'Stores fetched successfully',
    data: stores,
  });
}

async function getStoreById(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<StoreDTO['getStoreById']>;

  const { parsedParams: params } = request;

  const store = await storeService.getStoreByIdOrThrow(params.storeId);

  responseService.success(response, {
    message: 'Store fetched successfully',
    data: store,
  });
}

async function createStore(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<StoreDTO['createStore']>;

  const body = request.parsedBody;

  const store = await storeService.createStore(body);

  responseService.success(response, {
    message: 'Store created successfully',
    data: store,
    statusCode: StatusCodes.CREATED,
  });
}

async function updateStore(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<StoreDTO['updateStore']>;

  const { parsedBody: body, parsedParams: params } = request;

  const updatedStore = await storeService.updateStore({ id: params.storeId, data: body });

  responseService.success(response, {
    message: 'Store updated successfully',
    data: updatedStore,
  });
}

async function deleteStore(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<StoreDTO['getStoreById']>;

  const { parsedParams: params } = request;

  const deletedStore = await storeService.deleteStore({ id: params.storeId });

  responseService.success(response, {
    message: 'Store deleted successfully',
    data: deletedStore,
  });
}

const storeController = {
  getStores,
  getStoresList,
  getStoreById,
  createStore,
  updateStore,
  deleteStore,
};

export default storeController;
