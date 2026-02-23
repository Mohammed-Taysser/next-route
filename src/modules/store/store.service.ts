import prisma from '@/apps/prisma';
import { StatusCodes } from 'http-status-codes';
import { ApiError } from '@/shared/http/apiError.error';
import { errorCodes } from '@/shared/http/errorCodes.constant';
import { StoreCreateBody, StoreQueryFilter, StoreUpdateBody } from './store.dto';
import { buildStoreFilters } from './store.utils';

interface GetStoreListOptions {
  page: number;
  limit: number;
  filters: StoreQueryFilter;
}

class StoreService {
  async getStoreBasicList(filters: StoreQueryFilter) {
    const where = buildStoreFilters(filters);

    return prisma.store.findMany({
      select: {
        id: true,
        name: true,
      },
      where,
    });
  }

  async getStoreList(options: GetStoreListOptions) {
    const { page, limit, filters } = options;

    const skip = (page - 1) * limit;

    const where = buildStoreFilters(filters);

    return prisma.$transaction([
      prisma.store.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        where,
      }),
      prisma.store.count({ where }),
    ]);
  }

  async getStoreById(id: bigint) {
    return prisma.store.findUnique({ where: { id } });
  }

  async getStoreByIdOrThrow(id: bigint) {
    const store = await this.getStoreById(id);

    if (!store) {
      throw new ApiError(errorCodes.store.notFound, 'Store not found', StatusCodes.NOT_FOUND);
    }

    return store;
  }

  async createStore(data: StoreCreateBody) {
    return prisma.store.create({
      data: {
        name: data.name,
        isActive: data.isActive,
        phone: data.phone,
        maxOrders: data.maxOrders,
        latitude: data.latitude,
        longitude: data.longitude,
        address: data.address,
        brandId: data.brandId,
        hubId: data.hubId,
        zoneId: data.zoneId,
      },
    });
  }

  async updateStore(id: bigint, data: StoreUpdateBody) {
    await this.getStoreByIdOrThrow(id);

    return prisma.store.update({
      where: { id },
      data: {
        name: data.name,
        isActive: data.isActive,
        maxOrders: data.maxOrders,
        latitude: data.latitude,
        longitude: data.longitude,
        address: data.address,
        brandId: data.brandId,
        hubId: data.hubId,
        zoneId: data.zoneId,
      },
    });
  }

  async deleteStore(id: bigint) {
    await this.getStoreByIdOrThrow(id);

    return prisma.store.delete({ where: { id } });
  }
}

export default new StoreService();
