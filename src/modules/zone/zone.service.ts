import prisma from '@/apps/prisma';
import { connectIfExists } from '@/shared/utils/prisma.utils';
import { ZoneCreateBody, ZoneQueryFilter, ZoneUpdateBody } from './zone.dto';
import { buildZoneFilters } from './zone.utils';

interface GetZoneListOptions {
  page: number;
  limit: number;
  filters: ZoneQueryFilter;
}

class ZoneService {
  async getZoneBasicList(filters: ZoneQueryFilter) {
    const where = buildZoneFilters(filters);

    return prisma.zone.findMany({
      select: {
        id: true,
        name: true,
      },
      where,
    });
  }

  async getZoneList(options: GetZoneListOptions) {
    const { page, limit, filters } = options;

    const skip = (page - 1) * limit;

    const where = buildZoneFilters(filters);

    return prisma.$transaction([
      prisma.zone.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        where,
      }),
      prisma.zone.count({ where }),
    ]);
  }

  async getZoneById(id: bigint) {
    return prisma.zone.findUnique({ where: { id } });
  }

  async createZone(data: ZoneCreateBody) {
    return prisma.zone.create({
      data: {
        name: data.name,
        isActive: data.isActive,
        city: { connect: { id: data.cityId } },
      },
    });
  }

  async updateZone(id: bigint, data: ZoneUpdateBody) {
    return prisma.zone.update({
      where: { id },
      data: {
        name: data.name,
        isActive: data.isActive,
        city: connectIfExists(data.cityId),
      },
    });
  }

  async deleteZone(id: bigint) {
    return prisma.zone.delete({ where: { id } });
  }
}

export default new ZoneService();
