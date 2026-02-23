import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';

import responseService from '@/shared/services/response.service';
import { TypedAuthenticatedRequest } from '@/types/express';
import type { BrandDTO } from './brand.type';
import brandService from './brand.service';

async function getBrands(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<BrandDTO['getBrandsList']>;
  const query = request.parsedQuery;

  const { limit, page } = query;

  const [brands, total] = await brandService.getBrandList({ page, limit, filters: query });

  responseService.paginated(response, {
    message: 'Brands fetched successfully',
    data: brands,
    metadata: {
      total: total,
      page: page,
      limit: limit,
    },
  });
}

async function getBrandsList(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<BrandDTO['getBrandsList']>;

  const brands = await brandService.getBrandBasicList(request.parsedQuery);

  responseService.success(response, {
    message: 'Brands fetched successfully',
    data: brands,
  });
}

async function getBrandById(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<BrandDTO['getBrandById']>;

  const { parsedParams: params } = request;

  const brand = await brandService.getBrandByIdOrThrow(params.brandId);

  responseService.success(response, {
    message: 'Brand fetched successfully',
    data: brand,
  });
}

async function createBrand(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<BrandDTO['createBrand']>;

  const body = request.parsedBody;

  const brand = await brandService.createBrand(body);

  responseService.success(response, {
    message: 'Brand created successfully',
    data: brand,
    statusCode: StatusCodes.CREATED,
  });
}

async function updateBrand(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<BrandDTO['updateBrand']>;

  const { parsedBody: body, parsedParams: params } = request;

  const updatedBrand = await brandService.updateBrand({ id: params.brandId, data: body });

  responseService.success(response, {
    message: 'Brand updated successfully',
    data: updatedBrand,
  });
}

async function deleteBrand(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<BrandDTO['getBrandById']>;

  const { parsedParams: params } = request;

  const deletedBrand = await brandService.deleteBrand({ id: params.brandId });

  responseService.success(response, {
    message: 'Brand deleted successfully',
    data: deletedBrand,
  });
}

const brandController = {
  getBrands,
  getBrandsList,
  getBrandById,
  createBrand,
  updateBrand,
  deleteBrand,
};

export default brandController;
