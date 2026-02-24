import { Prisma } from '@/generated';
import { toDateTimeFilter } from '@/shared/utils/prisma.utils';
import { CustomerQueryFilter } from './customer.type';

const buildCustomerFilters = (filters: CustomerQueryFilter): Prisma.CustomerWhereInput => {
  const where: Prisma.CustomerWhereInput = {
    name: {
      contains: filters.name,
      mode: 'insensitive',
    },

    phone: {
      contains: filters.phone,
      mode: 'insensitive',
    },

    latitude: filters.latitude,
    longitude: filters.longitude,
    createdAt: toDateTimeFilter(filters.createdAt),

    isActive: filters.isActive,
  };

  return where;
};

export { buildCustomerFilters };
