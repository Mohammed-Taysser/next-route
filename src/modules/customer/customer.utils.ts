import { Prisma } from '@/generated';
import { CustomerQueryFilter } from './customer.dto';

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

    isActive: filters.isActive,
  };

  return where;
};

export { buildCustomerFilters };
