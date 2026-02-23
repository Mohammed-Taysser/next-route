import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';

import responseService from '@/shared/services/response.service';
import { TypedAuthenticatedRequest } from '@/types/express';
import type { StoreUserDTO } from './store-user.type';
import storeUserService from './store-user.service';

async function getStoreUsers(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<StoreUserDTO['getStoreUsersList']>;
  const query = request.parsedQuery;

  const { limit, page } = query;

  const [storeUsers, total] = await storeUserService.getStoreUserList({
    page,
    limit,
    filters: query,
  });

  responseService.paginated(response, {
    message: 'Store users fetched successfully',
    data: storeUsers,
    metadata: {
      total: total,
      page: page,
      limit: limit,
    },
  });
}

async function getStoreUsersList(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<StoreUserDTO['getStoreUsersList']>;

  const storeUsers = await storeUserService.getStoreUserBasicList(request.parsedQuery);

  responseService.success(response, {
    message: 'Store users fetched successfully',
    data: storeUsers,
  });
}

async function getStoreUserById(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<StoreUserDTO['getStoreUserById']>;

  const { parsedParams: params } = request;

  const storeUser = await storeUserService.getStoreUserByIdOrThrow(params.storeUserId);

  responseService.success(response, {
    message: 'StoreUser fetched successfully',
    data: storeUser,
  });
}

async function createStoreUser(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<StoreUserDTO['createStoreUser']>;

  const body = request.parsedBody;

  const storeUser = await storeUserService.createStoreUser(body);

  responseService.success(response, {
    message: 'StoreUser created successfully',
    data: storeUser,
    statusCode: StatusCodes.CREATED,
  });
}

async function updateStoreUser(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<StoreUserDTO['updateStoreUser']>;

  const { parsedBody: body, parsedParams: params } = request;

  const updatedStoreUser = await storeUserService.updateStoreUser({
    id: params.storeUserId,
    data: body,
  });

  responseService.success(response, {
    message: 'Store User updated successfully',
    data: updatedStoreUser,
  });
}

async function deleteStoreUser(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<StoreUserDTO['getStoreUserById']>;

  const { parsedParams: params } = request;

  const deletedStoreUser = await storeUserService.deleteStoreUser({ id: params.storeUserId });

  responseService.success(response, {
    message: 'StoreUser deleted successfully',
    data: deletedStoreUser,
  });
}

const storeUserController = {
  getStoreUsers,
  getStoreUsersList,
  getStoreUserById,
  createStoreUser,
  updateStoreUser,
  deleteStoreUser,
};

export default storeUserController;
