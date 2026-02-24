import { Prisma } from '@/generated';
import { toDateTimeFilter } from '@/shared/utils/prisma.utils';
import { StoreUserQueryFilter } from './store-user.type';

const buildStoreUserFilters = (filters: StoreUserQueryFilter): Prisma.StoreUserWhereInput => {
  const where: Prisma.StoreUserWhereInput = {
    storeId: filters.storeId,
    user: {
      name: {
        contains: filters.name,
        mode: 'insensitive',
      },
      email: {
        contains: filters.email,
        mode: 'insensitive',
      },
      phone: {
        contains: filters.phone,
        mode: 'insensitive',
      },
      createdAt: toDateTimeFilter(filters.createdAt),
      isActive: filters.isActive,
    },
  };

  return where;
};

export { buildStoreUserFilters };
