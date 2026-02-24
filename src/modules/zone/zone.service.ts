import prisma from '@/apps/prisma';
import type { BasicListItem } from '@/shared/dto/list-options.dto';
import { ApiError } from '@/shared/http/api-error.error';
import { errorCodes } from '@/shared/http/error-codes.constant';
import deleteConstraintValidationService from '@/shared/services/delete-constraint-validation.service';
import { connectIfExists } from '@/shared/utils/prisma.utils';
import { StatusCodes } from 'http-status-codes';
import {
  DeleteZoneOptions,
  GetZoneListOptions,
  UpdateZoneOptions,
  ZoneCreateBody,
  ZoneQueryFilter,
} from './zone.type';
import { zoneDetailProjection, zoneListProjection } from './zone.projection';
import { buildZoneFilters } from './zone.utils';

class ZoneService {
  async getZoneBasicList(filters: ZoneQueryFilter): Promise<BasicListItem[]> {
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
        select: zoneListProjection,
      }),
      prisma.zone.count({ where }),
    ]);
  }

  async getZoneById(id: bigint) {
    return prisma.zone.findUnique({ where: { id }, select: zoneDetailProjection });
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
      select: zoneDetailProjection,
    });
  }

  async updateZone(options: UpdateZoneOptions) {
    const { id, data } = options;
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
      select: zoneDetailProjection,
    });
  }

  async deleteZone(options: DeleteZoneOptions) {
    const { id } = options;
    await this.getZoneByIdOrThrow(id);
    await this.validateZoneCanDelete(id);

    return prisma.zone.delete({ where: { id }, select: zoneDetailProjection });
  }

  async validateCityActive(cityId: bigint) {
    const city = await prisma.city.findUnique({
      where: { id: cityId },
      select: { id: true, isActive: true },
    });

    if (!city) {
      throw new ApiError(
        errorCodes.city.notFound,
        `Invalid city ID: ${cityId}`,
        StatusCodes.NOT_FOUND
      );
    }

    if (!city.isActive) {
      throw new ApiError(
        errorCodes.city.inactive,
        `Inactive city ID: ${cityId}`,
        StatusCodes.BAD_REQUEST
      );
    }

    return true;
  }

  async validateZoneCanDelete(zoneId: bigint) {
    const [hubsCount, storesCount, ordersCount, hubServedZonesCount, pricingTemplateZonesCount] =
      await Promise.all([
        prisma.hub.count({ where: { zoneId } }),
        prisma.store.count({ where: { zoneId } }),
        prisma.order.count({ where: { zoneId } }),
        prisma.hubZone.count({ where: { zoneId } }),
        prisma.pricingTemplateZone.count({ where: { zoneId } }),
      ]);

    const pricingListZonesCount = await prisma.pricingListZone.count({ where: { zoneId } });

    deleteConstraintValidationService.throwIfInUse('Zone', zoneId, [
      { name: 'hubs', count: hubsCount },
      { name: 'stores', count: storesCount },
      { name: 'orders', count: ordersCount },
      { name: 'hubServedZones', count: hubServedZonesCount },
      { name: 'pricingTemplateZones', count: pricingTemplateZonesCount },
      { name: 'pricingListZones', count: pricingListZonesCount },
    ]);

    return true;
  }
}

export default new ZoneService();
