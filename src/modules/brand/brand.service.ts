import prisma from '@/apps/prisma';
import type { BasicListItem } from '@/shared/dto/list-options.dto';
import { ApiError } from '@/shared/http/api-error.error';
import { errorCodes } from '@/shared/http/error-codes.constant';
import deleteConstraintValidationService from '@/shared/services/delete-constraint-validation.service';
import { StatusCodes } from 'http-status-codes';
import {
  BrandCreateBody,
  BrandQueryFilter,
  DeleteBrandOptions,
  GetBrandListOptions,
  UpdateBrandOptions,
} from './brand.type';
import { brandDetailProjection, brandListProjection } from './brand.projection';
import { buildBrandFilters } from './brand.utils';

class BrandService {
  async getBrandBasicList(filters: BrandQueryFilter): Promise<BasicListItem[]> {
    const where = buildBrandFilters(filters);

    return prisma.brand.findMany({
      select: {
        id: true,
        name: true,
      },
      where,
    });
  }

  async getBrandList(options: GetBrandListOptions) {
    const { page, limit, filters } = options;

    const skip = (page - 1) * limit;

    const where = buildBrandFilters(filters);

    return prisma.$transaction([
      prisma.brand.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        where,
        select: brandListProjection,
      }),
      prisma.brand.count({ where }),
    ]);
  }

  async getBrandById(id: bigint) {
    return prisma.brand.findUnique({ where: { id }, select: brandDetailProjection });
  }

  async getBrandByIdOrThrow(id: bigint) {
    const brand = await this.getBrandById(id);

    if (!brand) {
      throw new ApiError(errorCodes.brand.notFound, 'Brand not found', StatusCodes.NOT_FOUND);
    }

    return brand;
  }

  async createBrand(data: BrandCreateBody) {
    return prisma.brand.create({
      data: {
        name: data.name,
        isActive: data.isActive,
        maxOrdersPerTrip: data.maxOrdersPerTrip,
        isReceiptRequired: data.isReceiptRequired,
      },
      select: brandDetailProjection,
    });
  }

  async updateBrand(options: UpdateBrandOptions) {
    const { id, data } = options;
    await this.getBrandByIdOrThrow(id);

    return prisma.brand.update({
      where: { id },
      data: {
        name: data.name,
        isActive: data.isActive,
        maxOrdersPerTrip: data.maxOrdersPerTrip,
        isReceiptRequired: data.isReceiptRequired,
      },
      select: brandDetailProjection,
    });
  }

  async deleteBrand(options: DeleteBrandOptions) {
    const { id } = options;
    await this.getBrandByIdOrThrow(id);
    await this.validateBrandCanDelete(id);

    return prisma.brand.delete({ where: { id }, select: brandDetailProjection });
  }

  async validateBrandCanDelete(brandId: bigint) {
    const [storesCount, brandUsersCount] = await Promise.all([
      prisma.store.count({ where: { brandId } }),
      prisma.brandUser.count({ where: { brandId } }),
    ]);

    deleteConstraintValidationService.throwIfInUse('Brand', brandId, [
      { name: 'stores', count: storesCount },
      { name: 'brandUsers', count: brandUsersCount },
    ]);

    return true;
  }
}

export default new BrandService();
