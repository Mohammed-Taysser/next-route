import prisma from '@/apps/prisma';
import {
  PricingTemplateCreateBody,
  PricingTemplateQueryFilter,
  PricingTemplateUpdateBody,
} from './pricing-template.dto';
import { buildPricingTemplateFilters } from './pricing-template.utils';

interface GetPricingTemplateListOptions {
  page: number;
  limit: number;
  filters: PricingTemplateQueryFilter;
}

class PricingTemplateService {
  async getPricingTemplateBasicList(filters: PricingTemplateQueryFilter) {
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
      }),
      prisma.pricingTemplate.count({ where }),
    ]);
  }

  async getPricingTemplateById(id: bigint) {
    return prisma.pricingTemplate.findUnique({ where: { id } });
  }

  async createPricingTemplate(data: PricingTemplateCreateBody) {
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
      include: {
        zones: {
          include: {
            zone: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
    });
  }

  async updatePricingTemplate(id: bigint, data: PricingTemplateUpdateBody) {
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
      include: {
        zones: {
          include: {
            zone: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
    });
  }

  async deletePricingTemplate(id: bigint) {
    return prisma.pricingTemplate.delete({ where: { id } });
  }

  async getPricingTemplateZones(pricingTemplateId: bigint) {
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

  async validateHubExists(hubId: bigint) {
    const hub = await prisma.hub.findUnique({
      where: { id: hubId },
      select: { id: true },
    });

    return Boolean(hub);
  }

  async validateZonesExist(zoneIds: bigint[]) {
    const existingZones = await prisma.zone.findMany({
      where: { id: { in: zoneIds } },
      select: { id: true },
    });

    const existingIds = new Set(existingZones.map((zone) => zone.id));

    return zoneIds.filter((zoneId) => !existingIds.has(zoneId));
  }
}

export default new PricingTemplateService();
