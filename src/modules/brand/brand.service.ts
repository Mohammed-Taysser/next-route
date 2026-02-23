import prisma from '@/apps/prisma';
import { StatusCodes } from 'http-status-codes';
import { ApiError } from '@/shared/http/apiError.error';
import { errorCodes } from '@/shared/http/errorCodes.constant';
import { BrandCreateBody, BrandQueryFilter, BrandUpdateBody } from './brand.dto';
import { buildBrandFilters } from './brand.utils';

interface GetBrandListOptions {
  page: number;
  limit: number;
  filters: BrandQueryFilter;
}

class BrandService {
  async getBrandBasicList(filters: BrandQueryFilter) {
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
      }),
      prisma.brand.count({ where }),
    ]);
  }

  async getBrandById(id: bigint) {
    return prisma.brand.findUnique({ where: { id } });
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
    });
  }

  async updateBrand(id: bigint, data: BrandUpdateBody) {
    await this.getBrandByIdOrThrow(id);

    return prisma.brand.update({
      where: { id },
      data: {
        name: data.name,
        isActive: data.isActive,
        maxOrdersPerTrip: data.maxOrdersPerTrip,
        isReceiptRequired: data.isReceiptRequired,
      },
    });
  }

  async deleteBrand(id: bigint) {
    await this.getBrandByIdOrThrow(id);

    return prisma.brand.delete({ where: { id } });
  }
}

export default new BrandService();
