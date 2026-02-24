import { Prisma } from '@/generated';
import { toDateTimeFilter } from '@/shared/utils/prisma.utils';
import { BrandQueryFilter } from './brand.type';

const buildBrandFilters = (filters: BrandQueryFilter): Prisma.BrandWhereInput => {
  const where: Prisma.BrandWhereInput = {
    name: {
      contains: filters.name,
      mode: 'insensitive',
    },

    maxOrdersPerTrip: filters.maxOrdersPerTrip,
    isReceiptRequired: filters.isReceiptRequired,
    createdAt: toDateTimeFilter(filters.createdAt),

    isActive: filters.isActive,
  };

  return where;
};

export { buildBrandFilters };
