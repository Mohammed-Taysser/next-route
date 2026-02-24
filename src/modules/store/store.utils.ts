import { Prisma } from '@/generated';
import { toDateTimeFilter } from '@/shared/utils/prisma.utils';
import { StoreQueryFilter } from './store.type';

const buildStoreFilters = (filters: StoreQueryFilter): Prisma.StoreWhereInput => {
  const where: Prisma.StoreWhereInput = {
    name: {
      contains: filters.name,
      mode: 'insensitive',
    },

    phone: {
      contains: filters.phone,
      mode: 'insensitive',
    },

    maxOrders: filters.maxOrders,
    latitude: filters.latitude,
    longitude: filters.longitude,

    brandId: filters.brandId,
    hubId: filters.hubId,
    zoneId: filters.zoneId,
    createdAt: toDateTimeFilter(filters.createdAt),

    isActive: filters.isActive,
  };

  return where;
};

export { buildStoreFilters };
