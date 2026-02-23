import prisma from '@/apps/prisma';
import { StatusCodes } from 'http-status-codes';
import { ApiError } from '@/shared/http/apiError.error';
import { errorCodes } from '@/shared/http/errorCodes.constant';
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

  async getZoneByIdOrThrow(id: bigint) {
    const zone = await this.getZoneById(id);

    if (!zone) {
      throw new ApiError(errorCodes.zone.notFound, 'Zone not found', StatusCodes.NOT_FOUND);
    }

    return zone;
  }

  async createZone(data: ZoneCreateBody) {
    await this.validateCityActive(data.cityId);

    return prisma.zone.create({
      data: {
        name: data.name,
        isActive: data.isActive,
        city: { connect: { id: data.cityId } },
      },
    });
  }

  async updateZone(id: bigint, data: ZoneUpdateBody) {
    await this.getZoneByIdOrThrow(id);

    if (data.cityId) {
      await this.validateCityActive(data.cityId);
    }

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
    await this.getZoneByIdOrThrow(id);

    return prisma.zone.delete({ where: { id } });
  }

  async validateCityActive(cityId: bigint) {
    const city = await prisma.city.findUnique({
      where: { id: cityId },
      select: { id: true, isActive: true },
    });

    if (!city) {
      throw new ApiError(errorCodes.city.notFound, `Invalid city ID: ${cityId}`, StatusCodes.NOT_FOUND);
    }

    if (!city.isActive) {
      throw new ApiError(errorCodes.city.inactive, `Inactive city ID: ${cityId}`, StatusCodes.BAD_REQUEST);
    }

    return true;
  }
}

export default new ZoneService();
