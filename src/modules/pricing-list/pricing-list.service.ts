import prisma from '@/apps/prisma';
import type { BasicListItem } from '@/shared/dto/list-options.dto';
import { ApiError } from '@/shared/http/api-error.error';
import { errorCodes } from '@/shared/http/error-codes.constant';
import deleteConstraintValidationService from '@/shared/services/delete-constraint-validation.service';
import { StatusCodes } from 'http-status-codes';
import {
  DeletePricingListOptions,
  GetPricingListListOptions,
  PricingListCreateBody,
  PricingListQueryFilter,
  UpdatePricingListOptions,
} from './pricing-list.type';
import { pricingListDetailProjection, pricingListListProjection } from './pricing-list.projection';
import { buildPricingListFilters } from './pricing-list.utils';

class PricingListService {
  async getPricingListBasicList(filters: PricingListQueryFilter): Promise<BasicListItem[]> {
    const where = buildPricingListFilters(filters);

    return prisma.pricingList.findMany({
      select: {
        id: true,
        name: true,
      },
      where,
    });
  }

  async getPricingListList(options: GetPricingListListOptions) {
    const { page, limit, filters } = options;
    const skip = (page - 1) * limit;
    const where = buildPricingListFilters(filters);

    return prisma.$transaction([
      prisma.pricingList.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        where,
        select: pricingListListProjection,
      }),
      prisma.pricingList.count({ where }),
    ]);
  }

  async getPricingListById(id: bigint) {
    return prisma.pricingList.findUnique({ where: { id }, select: pricingListDetailProjection });
  }

  async getPricingListByIdOrThrow(id: bigint) {
    const pricingList = await this.getPricingListById(id);

    if (!pricingList) {
      throw new ApiError(
        errorCodes.pricingList.notFound,
        'Pricing list not found',
        StatusCodes.NOT_FOUND
      );
    }

    return pricingList;
  }

  async createPricingList(data: PricingListCreateBody) {
    const store = await this.validateStoreExist(data.storeId);
    const pricingTemplate = await this.validatePricingTemplateExist(data.pricingTemplateId);
    await this.validateZonesExist(data.zones.map((zone) => zone.zoneId));
    this.validateStoreTemplateHubMatch({
      storeHubId: store.hubId,
      pricingTemplateHubId: pricingTemplate.hubId,
    });
    await this.validateZonesInPricingTemplate({
      pricingTemplateId: data.pricingTemplateId,
      zoneIds: data.zones.map((zone) => zone.zoneId),
    });

    return prisma.pricingList.create({
      data: {
        name: data.name,
        isActive: data.isActive,
        storeId: data.storeId,
        pricingTemplateId: data.pricingTemplateId,
        zones: {
          create: data.zones.map((zone) => ({
            zoneId: zone.zoneId,
            price: zone.price,
          })),
        },
      },
      select: pricingListDetailProjection,
    });
  }

  async updatePricingList(options: UpdatePricingListOptions) {
    const { id, data } = options;
    const pricingList = await this.getPricingListByIdOrThrow(id);

    if (data.storeId) {
      await this.validateStoreExist(data.storeId);
    }

    if (data.pricingTemplateId) {
      await this.validatePricingTemplateExist(data.pricingTemplateId);
    }

    if (data.zones) {
      await this.validateZonesExist(data.zones.map((zone) => zone.zoneId));
    }

    if (data.storeId || data.pricingTemplateId || data.zones) {
      const targetStoreId = data.storeId ?? pricingList.storeId;
      const targetPricingTemplateId = data.pricingTemplateId ?? pricingList.pricingTemplateId;
      const targetZoneIds =
        data.zones?.map((zone) => zone.zoneId) ?? pricingList.zones.map((zone) => zone.zoneId);

      const [store, pricingTemplate] = await Promise.all([
        this.validateStoreExist(targetStoreId),
        this.validatePricingTemplateExist(targetPricingTemplateId),
      ]);

      this.validateStoreTemplateHubMatch({
        storeHubId: store.hubId,
        pricingTemplateHubId: pricingTemplate.hubId,
      });

      await this.validateZonesInPricingTemplate({
        pricingTemplateId: targetPricingTemplateId,
        zoneIds: targetZoneIds,
      });
    }

    return prisma.pricingList.update({
      where: { id },
      data: {
        name: data.name,
        isActive: data.isActive,
        storeId: data.storeId,
        pricingTemplateId: data.pricingTemplateId,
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
      select: pricingListDetailProjection,
    });
  }

  async deletePricingList(options: DeletePricingListOptions) {
    const { id } = options;
    await this.getPricingListByIdOrThrow(id);
    await this.validatePricingListCanDelete(id);

    return prisma.pricingList.delete({ where: { id }, select: pricingListDetailProjection });
  }

  async getPricingListZones(pricingListId: bigint) {
    await this.getPricingListByIdOrThrow(pricingListId);

    return prisma.pricingListZone.findMany({
      where: { pricingListId },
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

  async validateStoreExist(storeId: bigint) {
    const store = await prisma.store.findUnique({
      where: { id: storeId },
      select: { id: true, isActive: true, hubId: true },
    });

    if (!store) {
      throw new ApiError(
        errorCodes.store.notFound,
        `Invalid store ID: ${storeId}`,
        StatusCodes.NOT_FOUND
      );
    }

    if (!store.isActive) {
      throw new ApiError(
        errorCodes.store.inactive,
        `Inactive store ID: ${storeId}`,
        StatusCodes.BAD_REQUEST
      );
    }

    return store;
  }

  async validatePricingTemplateExist(pricingTemplateId: bigint) {
    const pricingTemplate = await prisma.pricingTemplate.findUnique({
      where: { id: pricingTemplateId },
      select: { id: true, isActive: true, hubId: true },
    });

    if (!pricingTemplate) {
      throw new ApiError(
        errorCodes.pricingTemplate.notFound,
        `Invalid pricing template ID: ${pricingTemplateId}`,
        StatusCodes.NOT_FOUND
      );
    }

    if (!pricingTemplate.isActive) {
      throw new ApiError(
        errorCodes.pricingTemplate.inactive,
        `Inactive pricing template ID: ${pricingTemplateId}`,
        StatusCodes.BAD_REQUEST
      );
    }

    return pricingTemplate;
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

  async validatePricingListCanDelete(pricingListId: bigint) {
    const zonesCount = await prisma.pricingListZone.count({ where: { pricingListId } });

    deleteConstraintValidationService.throwIfInUse('PricingList', pricingListId, [
      { name: 'zones', count: zonesCount },
    ]);

    return true;
  }

  validateStoreTemplateHubMatch(options: { storeHubId: bigint; pricingTemplateHubId: bigint }) {
    const { storeHubId, pricingTemplateHubId } = options;

    if (storeHubId !== pricingTemplateHubId) {
      throw new ApiError(
        errorCodes.pricingList.storeTemplateHubMismatch,
        `Store hub ID ${storeHubId} does not match pricing template hub ID ${pricingTemplateHubId}`,
        StatusCodes.BAD_REQUEST
      );
    }

    return true;
  }

  async validateZonesInPricingTemplate(options: { pricingTemplateId: bigint; zoneIds: bigint[] }) {
    const { pricingTemplateId, zoneIds } = options;

    const templateZones = await prisma.pricingTemplateZone.findMany({
      where: {
        pricingTemplateId,
        zoneId: { in: zoneIds },
      },
      select: { zoneId: true },
    });

    const templateZoneIds = new Set(templateZones.map((zone) => zone.zoneId));
    const outOfTemplateZoneIds = zoneIds.filter((zoneId) => !templateZoneIds.has(zoneId));

    if (outOfTemplateZoneIds.length > 0) {
      throw new ApiError(
        errorCodes.pricingList.zoneTemplateMismatch,
        `Zone IDs not included in pricing template ID ${pricingTemplateId}: ${outOfTemplateZoneIds.join(' | ')}`,
        StatusCodes.BAD_REQUEST
      );
    }

    return true;
  }
}

export default new PricingListService();
