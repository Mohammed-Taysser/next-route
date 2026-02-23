import { Prisma } from '@/generated';
import { toDateTimeFilter } from '@/shared/utils/prisma.utils';
import { PricingTemplateQueryFilter } from './pricing-template.type';

const buildPricingTemplateFilters = (
  filters: PricingTemplateQueryFilter
): Prisma.PricingTemplateWhereInput => {
  const where: Prisma.PricingTemplateWhereInput = {
    name: {
      contains: filters.name,
    },
    isActive: filters.isActive,
    hubId: filters.hubId,
    createdAt: toDateTimeFilter(filters.createdAt),
  };

  return where;
};

export { buildPricingTemplateFilters };
