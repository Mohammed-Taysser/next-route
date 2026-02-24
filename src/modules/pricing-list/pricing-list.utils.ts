import { Prisma } from '@/generated';
import { toDateTimeFilter } from '@/shared/utils/prisma.utils';
import { PricingListQueryFilter } from './pricing-list.type';

const buildPricingListFilters = (filters: PricingListQueryFilter): Prisma.PricingListWhereInput => {
  const where: Prisma.PricingListWhereInput = {
    name: {
      contains: filters.name,
      mode: 'insensitive',
    },
    isActive: filters.isActive,
    storeId: filters.storeId,
    pricingTemplateId: filters.pricingTemplateId,
    zones: {
      some: {
        zoneId: {
          in: filters.zoneIds,
        },
      },
    },
    createdAt: toDateTimeFilter(filters.createdAt),
  };

  return where;
};

export { buildPricingListFilters };
