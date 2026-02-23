import { Prisma } from '@/generated';
import { BrandQueryFilter } from './brand.dto';

const buildBrandFilters = (filters: BrandQueryFilter): Prisma.BrandWhereInput => {
  const where: Prisma.BrandWhereInput = {
    name: {
      contains: filters.name,
    },

    maxOrdersPerTrip: filters.maxOrdersPerTrip,
    isReceiptRequired: filters.isReceiptRequired,

    isActive: filters.isActive,
  };

  return where;
};

export { buildBrandFilters };
