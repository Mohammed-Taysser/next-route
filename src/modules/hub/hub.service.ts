import prisma from '@/apps/prisma';
import tokenService from '@/shared/services/token.service';
import { connectIfExists } from '@/shared/utils/prisma.utils';
import { HubCreateBody, HubQueryFilter, HubUpdateBody } from './hub.dto';
import { buildHubFilters } from './hub.utils';
import { ApiError } from '@/shared/http/apiError.error';
import { errorCodes } from '@/shared/http/errorCodes.constant';

interface GetHubListOptions {
  page: number;
  limit: number;
  filters: HubQueryFilter;
}

class HubService {
  async getHubBasicList(filters: HubQueryFilter) {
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
      }),
      prisma.hub.count({ where }),
    ]);
  }

  async getHubById(id: bigint) {
    return prisma.hub.findUnique({ where: { id } });
  }

  async createHub(data: HubCreateBody) {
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
    });
  }

  async updateHub(id: bigint, data: HubUpdateBody) {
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
    });
  }

  async deleteHub(id: bigint) {
    return prisma.hub.delete({ where: { id } });
  }

  async validateZonesExist(zoneIds: bigint[]) {
    const existingZones = await prisma.zone.findMany({
      where: { id: { in: zoneIds } },
      select: { id: true },
    });

    const existingIds = new Set(existingZones.map((h) => h.id));

    const invalidIds = zoneIds.filter((id) => !existingIds.has(id));

    if (invalidIds.length > 0) {
      throw new ApiError(errorCodes.hub.notFound, `Invalid zone IDs: ${invalidIds.join(' | ')}`);
    }

    return true;
  }
}

export default new HubService();
