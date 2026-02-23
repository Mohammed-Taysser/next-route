import prisma from '@/apps/prisma';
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
    return prisma.brand.delete({ where: { id } });
  }
}

export default new BrandService();
