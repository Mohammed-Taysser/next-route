import { Prisma } from '@/generated';
import { toDateTimeFilter } from '@/shared/utils/prisma.utils';
import { CustomerQueryFilter } from './customer.type';

const buildCustomerFilters = (filters: CustomerQueryFilter): Prisma.CustomerWhereInput => {
  const where: Prisma.CustomerWhereInput = {
    name: {
      contains: filters.name,
    },

    phone: {
      contains: filters.phone,
    },

    latitude: filters.latitude,
    longitude: filters.longitude,
    createdAt: toDateTimeFilter(filters.createdAt),

    isActive: filters.isActive,
  };

  return where;
};

export { buildCustomerFilters };
