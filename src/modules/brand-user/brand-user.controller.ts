import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';

import { ApiError } from '@/shared/http/apiError.error';
import { errorCodes } from '@/shared/http/errorCodes.constant';
import responseService from '@/shared/services/response.service';
import { TypedAuthenticatedRequest } from '@/types/express';
import storeService from '../store/store.service';
import type { BrandUserDTO } from './brand-user.dto';
import brandUserService from './brand-user.service';
import brandService from '../brand/brand.service';

async function getBrandUsers(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<BrandUserDTO['getBrandUsersList']>;
  const query = request.parsedQuery;

  const { limit, page } = query;

  const [brandUsers, total] = await brandUserService.getBrandUserList({
    page,
    limit,
    filters: query,
  });

  responseService.paginated(response, {
    message: 'Brand users fetched successfully',
    data: brandUsers,
    metadata: {
      total: total,
      page: page,
      limit: limit,
    },
  });
}

async function getBrandUsersList(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<BrandUserDTO['getBrandUsersList']>;

  const brandUsers = await brandUserService.getBrandUserBasicList(request.parsedQuery);

  responseService.success(response, {
    message: 'Brand users fetched successfully',
    data: brandUsers,
  });
}

async function getBrandUserById(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<BrandUserDTO['getBrandUserById']>;

  const { parsedParams: params } = request;

  const brandUser = await brandUserService.getBrandUserById(params.brandUserId);

  if (!brandUser) {
    throw new ApiError(errorCodes.store.notFound, 'Brand User not found', StatusCodes.NOT_FOUND);
  }

  responseService.success(response, {
    message: 'BrandUser fetched successfully',
    data: brandUser,
  });
}

async function createBrandUser(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<BrandUserDTO['createBrandUser']>;

  const body = request.parsedBody;

  const brand = await storeService.getStoreById(body.brandId);

  if (!brand) {
    throw new ApiError(errorCodes.brand.notFound, 'Brand not found', StatusCodes.NOT_FOUND);
  }

  const brandUser = await brandUserService.createBrandUser(body);

  responseService.success(response, {
    message: 'BrandUser created successfully',
    data: brandUser,
    statusCode: StatusCodes.CREATED,
  });
}

async function updateBrandUser(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<BrandUserDTO['updateBrandUser']>;

  const { parsedBody: body, parsedParams: params } = request;

  const brandUser = await brandUserService.getBrandUserById(params.brandUserId);

  if (!brandUser) {
    throw new ApiError(
      errorCodes.brandUser.notFound,
      'Brand User not found',
      StatusCodes.NOT_FOUND
    );
  }

  if (body.brandId) {
    const brand = await brandService.getBrandById(body.brandId);

    if (!brand) {
      throw new ApiError(errorCodes.brand.notFound, 'Brand not found', StatusCodes.NOT_FOUND);
    }
  }

  const updatedBrandUser = await brandUserService.updateBrandUser(params.brandUserId, body);

  responseService.success(response, {
    message: 'Brand User updated successfully',
    data: updatedBrandUser,
  });
}

async function deleteBrandUser(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<BrandUserDTO['getBrandUserById']>;

  const { parsedParams: params } = request;

  const brandUser = await brandUserService.getBrandUserById(params.brandUserId);

  if (!brandUser) {
    throw new ApiError(
      errorCodes.brandUser.notFound,
      'Brand User not found',
      StatusCodes.NOT_FOUND
    );
  }

  const deletedBrandUser = await brandUserService.deleteBrandUser(params.brandUserId);

  responseService.success(response, {
    message: 'Brand User deleted successfully',
    data: deletedBrandUser,
  });
}

const brandUserController = {
  getBrandUsers,
  getBrandUsersList,
  getBrandUserById,
  createBrandUser,
  updateBrandUser,
  deleteBrandUser,
};

export default brandUserController;
