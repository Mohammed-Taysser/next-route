import prisma from '@/apps/prisma';
import type { BasicListItem } from '@/shared/dto/list-options.dto';
import { ApiError } from '@/shared/http/api-error.error';
import { errorCodes } from '@/shared/http/error-codes.constant';
import deleteConstraintValidationService from '@/shared/services/delete-constraint-validation.service';
import { StatusCodes } from 'http-status-codes';
import {
  DeleteStoreOptions,
  GetStoreListOptions,
  StoreCreateBody,
  StoreQueryFilter,
  UpdateStoreOptions,
} from './store.type';
import { storeDetailProjection, storeListProjection } from './store.projection';
import { buildStoreFilters } from './store.utils';

class StoreService {
  async getStoreBasicList(filters: StoreQueryFilter): Promise<BasicListItem[]> {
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
        select: storeListProjection,
      }),
      prisma.store.count({ where }),
    ]);
  }

  async getStoreById(id: bigint) {
    return prisma.store.findUnique({ where: { id }, select: storeDetailProjection });
  }

  async getStoreByIdOrThrow(id: bigint) {
    const store = await this.getStoreById(id);

    if (!store) {
      throw new ApiError(errorCodes.store.notFound, 'Store not found', StatusCodes.NOT_FOUND);
    }

    return store;
  }

  async createStore(data: StoreCreateBody) {
    await this.validateBrandActive(data.brandId);
    await this.validateHubActive(data.hubId);
    await this.validateZoneActive(data.zoneId);
    await this.validateHubServesZone({ hubId: data.hubId, zoneId: data.zoneId });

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
      select: storeDetailProjection,
    });
  }

  async updateStore(options: UpdateStoreOptions) {
    const { id, data } = options;
    const store = await this.getStoreByIdOrThrow(id);

    if (data.brandId) {
      await this.validateBrandActive(data.brandId);
    }

    if (data.hubId) {
      await this.validateHubActive(data.hubId);
    }

    if (data.zoneId) {
      await this.validateZoneActive(data.zoneId);
    }

    if (data.hubId || data.zoneId) {
      await this.validateHubServesZone({
        hubId: data.hubId ?? store.hubId,
        zoneId: data.zoneId ?? store.zoneId,
      });
    }

    return prisma.store.update({
      where: { id },
      data: {
        name: data.name,
        phone: data.phone,
        isActive: data.isActive,
        maxOrders: data.maxOrders,
        latitude: data.latitude,
        longitude: data.longitude,
        address: data.address,
        brandId: data.brandId,
        hubId: data.hubId,
        zoneId: data.zoneId,
      },
      select: storeDetailProjection,
    });
  }

  async deleteStore(options: DeleteStoreOptions) {
    const { id } = options;
    await this.getStoreByIdOrThrow(id);
    await this.validateStoreCanDelete(id);

    return prisma.store.delete({ where: { id }, select: storeDetailProjection });
  }

  async validateBrandActive(brandId: bigint) {
    const brand = await prisma.brand.findUnique({
      where: { id: brandId },
      select: { id: true, isActive: true },
    });

    if (!brand) {
      throw new ApiError(
        errorCodes.brand.notFound,
        `Invalid brand ID: ${brandId}`,
        StatusCodes.NOT_FOUND
      );
    }

    if (!brand.isActive) {
      throw new ApiError(
        errorCodes.brand.inactive,
        `Inactive brand ID: ${brandId}`,
        StatusCodes.BAD_REQUEST
      );
    }

    return true;
  }

  async validateHubActive(hubId: bigint) {
    const hub = await prisma.hub.findUnique({
      where: { id: hubId },
      select: { id: true, isActive: true },
    });

    if (!hub) {
      throw new ApiError(
        errorCodes.hub.notFound,
        `Invalid hub ID: ${hubId}`,
        StatusCodes.NOT_FOUND
      );
    }

    if (!hub.isActive) {
      throw new ApiError(
        errorCodes.hub.inactive,
        `Inactive hub ID: ${hubId}`,
        StatusCodes.BAD_REQUEST
      );
    }

    return true;
  }

  async validateZoneActive(zoneId: bigint) {
    const zone = await prisma.zone.findUnique({
      where: { id: zoneId },
      select: { id: true, isActive: true },
    });

    if (!zone) {
      throw new ApiError(
        errorCodes.zone.notFound,
        `Invalid zone ID: ${zoneId}`,
        StatusCodes.NOT_FOUND
      );
    }

    if (!zone.isActive) {
      throw new ApiError(
        errorCodes.zone.inactive,
        `Inactive zone ID: ${zoneId}`,
        StatusCodes.BAD_REQUEST
      );
    }

    return true;
  }

  async validateStoreCanDelete(storeId: bigint) {
    const [ordersCount, pricingListsCount, storeUsersCount, brandUsersCount] = await Promise.all([
      prisma.order.count({ where: { storeId } }),
      prisma.pricingList.count({ where: { storeId } }),
      prisma.storeUser.count({ where: { storeId } }),
      prisma.brandUser.count({
        where: {
          stores: {
            some: { id: storeId },
          },
        },
      }),
    ]);

    deleteConstraintValidationService.throwIfInUse('Store', storeId, [
      { name: 'orders', count: ordersCount },
      { name: 'pricingLists', count: pricingListsCount },
      { name: 'storeUsers', count: storeUsersCount },
      { name: 'brandUsers', count: brandUsersCount },
    ]);

    return true;
  }

  async validateHubServesZone(options: { hubId: bigint; zoneId: bigint }) {
    const { hubId, zoneId } = options;

    const hubZone = await prisma.hubZone.findUnique({
      where: {
        hubId_zoneId: {
          hubId,
          zoneId,
        },
      },
      select: { hubId: true },
    });

    if (!hubZone) {
      throw new ApiError(
        errorCodes.store.zoneHubMismatch,
        `Zone ID ${zoneId} is not served by hub ID ${hubId}`,
        StatusCodes.BAD_REQUEST
      );
    }

    return true;
  }
}

export default new StoreService();
