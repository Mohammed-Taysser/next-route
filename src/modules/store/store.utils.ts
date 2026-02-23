import { Prisma } from '@/generated';
import { StoreQueryFilter } from './store.dto';

const buildStoreFilters = (filters: StoreQueryFilter): Prisma.StoreWhereInput => {
  const where: Prisma.StoreWhereInput = {
    name: {
      contains: filters.name,
    },

    phone: {
      contains: filters.phone,
    },

    maxOrders: filters.maxOrders,
    latitude: filters.latitude,
    longitude: filters.longitude,

    brandId: filters.brandId,
    hubId: filters.hubId,
    zoneId: filters.zoneId,

    isActive: filters.isActive,
  };

  return where;
};

export { buildStoreFilters };
