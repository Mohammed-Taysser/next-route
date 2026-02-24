import prisma from '@/apps/prisma';
import type { BasicListItem } from '@/shared/dto/list-options.dto';
import { ApiError } from '@/shared/http/api-error.error';
import { errorCodes } from '@/shared/http/error-codes.constant';
import deleteConstraintValidationService from '@/shared/services/delete-constraint-validation.service';
import { connectIfExists } from '@/shared/utils/prisma.utils';
import { StatusCodes } from 'http-status-codes';
import {
  DeleteHubOptions,
  GetHubListOptions,
  HubCreateBody,
  HubQueryFilter,
  UpdateHubOptions,
} from './hub.type';
import { hubDetailProjection, hubListProjection } from './hub.projection';
import { buildHubFilters } from './hub.utils';

class HubService {
  async getHubBasicList(filters: HubQueryFilter): Promise<BasicListItem[]> {
    const where = buildHubFilters(filters);

    return prisma.hub.findMany({
      select: {
        id: true,
        name: true,
      },
      where,
    });
  }

  async getHubList(options: GetHubListOptions) {
    const { page, limit, filters } = options;

    const skip = (page - 1) * limit;

    const where = buildHubFilters(filters);

    return prisma.$transaction([
      prisma.hub.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        where,
        select: hubListProjection,
      }),
      prisma.hub.count({ where }),
    ]);
  }

  async getHubById(id: bigint) {
    return prisma.hub.findUnique({ where: { id }, select: hubDetailProjection });
  }

  async getHubByIdOrThrow(id: bigint) {
    const hub = await this.getHubById(id);

    if (!hub) {
      throw new ApiError(errorCodes.hub.notFound, 'Hub not found', StatusCodes.NOT_FOUND);
    }

    return hub;
  }

  async createHub(data: HubCreateBody) {
    await this.validateZoneExist(data.zoneId);
    await this.validateZonesExist(data.servedZoneIds);

    return prisma.hub.create({
      data: {
        name: data.name,
        latitude: data.latitude,
        longitude: data.longitude,
        zoneId: data.zoneId,
        address: data.address,
        radius: data.radius,

        servedZones: {
          create: data.servedZoneIds.map((zoneId) => ({
            zone: { connect: { id: zoneId } },
          })),
        },
      },
      select: hubDetailProjection,
    });
  }

  async updateHub(options: UpdateHubOptions) {
    const { id, data } = options;
    await this.getHubByIdOrThrow(id);

    if (data.zoneId) {
      await this.validateZoneExist(data.zoneId);
    }

    if (data.servedZoneIds) {
      await this.validateZonesExist(data.servedZoneIds);
    }

    return prisma.hub.update({
      where: { id },
      data: {
        address: data.address,
        name: data.name,
        radius: data.radius,
        longitude: data.longitude,
        latitude: data.latitude,

        servedZones: data.servedZoneIds
          ? {
              set: data.servedZoneIds.map((zoneId) => ({
                hubId_zoneId: { hubId: id, zoneId },
              })),
            }
          : undefined,

        zone: connectIfExists(data.zoneId),
      },
      select: hubDetailProjection,
    });
  }

  async deleteHub(options: DeleteHubOptions) {
    const { id } = options;
    await this.getHubByIdOrThrow(id);
    await this.validateHubCanDelete(id);

    return prisma.hub.delete({ where: { id }, select: hubDetailProjection });
  }

  async validateZonesExist(zoneIds: bigint[]) {
    const existingZones = await prisma.zone.findMany({
      where: { id: { in: zoneIds } },
      select: { id: true, isActive: true },
    });

    const existingIds = new Set(existingZones.map((zone) => zone.id));

    const invalidIds = zoneIds.filter((id) => !existingIds.has(id));
    const inactiveIds = existingZones.filter((zone) => !zone.isActive).map((zone) => zone.id);

    if (invalidIds.length > 0) {
      throw new ApiError(
        errorCodes.zone.notFound,
        `Invalid zone IDs: ${invalidIds.join(' | ')}`,
        StatusCodes.NOT_FOUND
      );
    }

    if (inactiveIds.length > 0) {
      throw new ApiError(
        errorCodes.zone.inactive,
        `Inactive zone IDs: ${inactiveIds.join(' | ')}`,
        StatusCodes.BAD_REQUEST
      );
    }

    return true;
  }

  async validateZoneExist(zoneId: bigint) {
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

  async validateHubCanDelete(hubId: bigint) {
    const [storesCount, ridersCount, pricingTemplatesCount, servedZonesCount, hubManagersCount] =
      await Promise.all([
        prisma.store.count({ where: { hubId } }),
        prisma.rider.count({ where: { hubId } }),
        prisma.pricingTemplate.count({ where: { hubId } }),
        prisma.hubZone.count({ where: { hubId } }),
        prisma.hubManager.count({
          where: {
            hubs: {
              some: { id: hubId },
            },
          },
        }),
      ]);

    deleteConstraintValidationService.throwIfInUse('Hub', hubId, [
      { name: 'stores', count: storesCount },
      { name: 'riders', count: ridersCount },
      { name: 'pricingTemplates', count: pricingTemplatesCount },
      { name: 'servedZones', count: servedZonesCount },
      { name: 'hubManagers', count: hubManagersCount },
    ]);

    return true;
  }
}

export default new HubService();
