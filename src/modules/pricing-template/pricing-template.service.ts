import prisma from '@/apps/prisma';
import type { BasicListItem } from '@/shared/dto/list-options.dto';
import { ApiError } from '@/shared/http/api-error.error';
import { errorCodes } from '@/shared/http/error-codes.constant';
import deleteConstraintValidationService from '@/shared/services/delete-constraint-validation.service';
import { StatusCodes } from 'http-status-codes';
import {
  DeletePricingTemplateOptions,
  GetPricingTemplateListOptions,
  PricingTemplateCreateBody,
  PricingTemplateQueryFilter,
  UpdatePricingTemplateOptions,
} from './pricing-template.type';
import { pricingTemplateDetailProjection, pricingTemplateListProjection } from './pricing-template.projection';
import { buildPricingTemplateFilters } from './pricing-template.utils';

class PricingTemplateService {
  async getPricingTemplateBasicList(filters: PricingTemplateQueryFilter): Promise<BasicListItem[]> {
    const where = buildPricingTemplateFilters(filters);

    return prisma.pricingTemplate.findMany({
      select: {
        id: true,
        name: true,
      },
      where,
    });
  }

  async getPricingTemplateList(options: GetPricingTemplateListOptions) {
    const { page, limit, filters } = options;

    const skip = (page - 1) * limit;

    const where = buildPricingTemplateFilters(filters);

    return prisma.$transaction([
      prisma.pricingTemplate.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        where,
        select: pricingTemplateListProjection,
      }),
      prisma.pricingTemplate.count({ where }),
    ]);
  }

  async getPricingTemplateById(id: bigint) {
    return prisma.pricingTemplate.findUnique({
      where: { id },
      select: pricingTemplateDetailProjection,
    });
  }

  async getPricingTemplateByIdOrThrow(id: bigint) {
    const pricingTemplate = await this.getPricingTemplateById(id);

    if (!pricingTemplate) {
      throw new ApiError(
        errorCodes.pricingTemplate.notFound,
        'Pricing template not found',
        StatusCodes.NOT_FOUND
      );
    }

    return pricingTemplate;
  }

  async createPricingTemplate(data: PricingTemplateCreateBody) {
    await this.validateHubExist(data.hubId);

    await this.validateZonesExist(data.zones.map((zone) => zone.zoneId));
    await this.validateHubServesZones({
      hubId: data.hubId,
      zoneIds: data.zones.map((zone) => zone.zoneId),
    });

    return prisma.pricingTemplate.create({
      data: {
        name: data.name,
        isActive: data.isActive,
        hubId: data.hubId,
        zones: {
          create: data.zones.map((zone) => ({
            zoneId: zone.zoneId,
            price: zone.price,
          })),
        },
      },
      select: pricingTemplateDetailProjection,
    });
  }

  async updatePricingTemplate(options: UpdatePricingTemplateOptions) {
    const { id, data } = options;
    const pricingTemplate = await this.getPricingTemplateByIdOrThrow(id);

    if (data.hubId) {
      await this.validateHubExist(data.hubId);
    }

    if (data.zones) {
      await this.validateZonesExist(data.zones.map((zone) => zone.zoneId));
    }

    if (data.hubId || data.zones) {
      await this.validateHubServesZones({
        hubId: data.hubId ?? pricingTemplate.hubId,
        zoneIds: data.zones?.map((zone) => zone.zoneId) ?? pricingTemplate.zones.map((zone) => zone.zoneId),
      });
    }

    return prisma.pricingTemplate.update({
      where: { id },
      data: {
        name: data.name,
        isActive: data.isActive,
        hubId: data.hubId,
        zones: data.zones
          ? {
              deleteMany: {},
              create: data.zones.map((zone) => ({
                zoneId: zone.zoneId,
                price: zone.price,
              })),
            }
          : undefined,
      },
      select: pricingTemplateDetailProjection,
    });
  }

  async deletePricingTemplate(options: DeletePricingTemplateOptions) {
    const { id } = options;
    await this.getPricingTemplateByIdOrThrow(id);
    await this.validatePricingTemplateCanDelete(id);

    return prisma.pricingTemplate.delete({ where: { id }, select: pricingTemplateDetailProjection });
  }

  async getPricingTemplateZones(pricingTemplateId: bigint) {
    await this.getPricingTemplateByIdOrThrow(pricingTemplateId);

    return prisma.pricingTemplateZone.findMany({
      where: { pricingTemplateId },
      include: {
        zone: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async validateHubExist(hubId: bigint) {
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

  async validateZonesExist(zoneIds: bigint[]) {
    const existingZones = await prisma.zone.findMany({
      where: { id: { in: zoneIds } },
      select: { id: true, isActive: true },
    });

    const existingIds = new Set(existingZones.map((zone) => zone.id));
    const invalidZoneIds = zoneIds.filter((zoneId) => !existingIds.has(zoneId));
    const inactiveZoneIds = existingZones.filter((zone) => !zone.isActive).map((zone) => zone.id);

    if (invalidZoneIds.length > 0) {
      throw new ApiError(
        errorCodes.zone.notFound,
        `Invalid zone IDs: ${invalidZoneIds.join(' | ')}`,
        StatusCodes.NOT_FOUND
      );
    }

    if (inactiveZoneIds.length > 0) {
      throw new ApiError(
        errorCodes.zone.inactive,
        `Inactive zone IDs: ${inactiveZoneIds.join(' | ')}`,
        StatusCodes.BAD_REQUEST
      );
    }

    return true;
  }

  async validatePricingTemplateCanDelete(pricingTemplateId: bigint) {
    const [pricingListsCount, zonesCount] = await Promise.all([
      prisma.pricingList.count({ where: { pricingTemplateId } }),
      prisma.pricingTemplateZone.count({ where: { pricingTemplateId } }),
    ]);

    deleteConstraintValidationService.throwIfInUse('PricingTemplate', pricingTemplateId, [
      { name: 'pricingLists', count: pricingListsCount },
      { name: 'zones', count: zonesCount },
    ]);

    return true;
  }

  async validateHubServesZones(options: { hubId: bigint; zoneIds: bigint[] }) {
    const { hubId, zoneIds } = options;

    const servedZones = await prisma.hubZone.findMany({
      where: {
        hubId,
        zoneId: { in: zoneIds },
      },
      select: { zoneId: true },
    });

    const servedZoneIds = new Set(servedZones.map((servedZone) => servedZone.zoneId));
    const outOfScopeZoneIds = zoneIds.filter((zoneId) => !servedZoneIds.has(zoneId));

    if (outOfScopeZoneIds.length > 0) {
      throw new ApiError(
        errorCodes.pricingTemplate.zoneHubMismatch,
        `Zone IDs not served by hub ID ${hubId}: ${outOfScopeZoneIds.join(' | ')}`,
        StatusCodes.BAD_REQUEST
      );
    }

    return true;
  }
}

export default new PricingTemplateService();
