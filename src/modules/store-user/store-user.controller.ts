import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';

import { ApiError } from '@/shared/http/apiError.error';
import { errorCodes } from '@/shared/http/errorCodes.constant';
import responseService from '@/shared/services/response.service';
import { TypedAuthenticatedRequest } from '@/types/express';
import storeService from '../store/store.service';
import type { StoreUserDTO } from './store-user.dto';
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

  const storeUser = await storeUserService.getStoreUserById(params.storeUserId);

  if (!storeUser) {
    throw new ApiError(errorCodes.store.notFound, 'StoreUser not found', StatusCodes.NOT_FOUND);
  }

  responseService.success(response, {
    message: 'StoreUser fetched successfully',
    data: storeUser,
  });
}

async function createStoreUser(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<StoreUserDTO['createStoreUser']>;

  const body = request.parsedBody;

  const store = await storeService.getStoreById(body.storeId);

  if (!store) {
    throw new ApiError(errorCodes.store.notFound, 'Store not found', StatusCodes.NOT_FOUND);
  }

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

  const storeUser = await storeUserService.getStoreUserById(params.storeUserId);

  if (!storeUser) {
    throw new ApiError(
      errorCodes.storeUser.notFound,
      'Store User not found',
      StatusCodes.NOT_FOUND
    );
  }

  if (body.storeId) {
    const store = await storeService.getStoreById(body.storeId);

    if (!store) {
      throw new ApiError(errorCodes.store.notFound, 'Store not found', StatusCodes.NOT_FOUND);
    }
  }

  const updatedStoreUser = await storeUserService.updateStoreUser(params.storeUserId, body);

  responseService.success(response, {
    message: 'Store User updated successfully',
    data: updatedStoreUser,
  });
}

async function deleteStoreUser(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<StoreUserDTO['getStoreUserById']>;

  const { parsedParams: params } = request;

  const storeUser = await storeUserService.getStoreUserById(params.storeUserId);

  if (!storeUser) {
    throw new ApiError(errorCodes.storeUser.notFound, 'StoreUser not found', StatusCodes.NOT_FOUND);
  }

  const deletedStoreUser = await storeUserService.deleteStoreUser(params.storeUserId);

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
