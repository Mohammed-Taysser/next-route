import { Prisma } from '@/generated';
import { toDateTimeFilter } from '@/shared/utils/prisma.utils';
import { StoreUserQueryFilter } from './store-user.type';

const buildStoreUserFilters = (filters: StoreUserQueryFilter): Prisma.StoreUserWhereInput => {
  const where: Prisma.StoreUserWhereInput = {
    user: {
      name: {
        contains: filters.name,
      },
      email: {
        contains: filters.email,
      },
      phone: {
        contains: filters.phone,
      },
      createdAt: toDateTimeFilter(filters.createdAt),
      isActive: filters.isActive,
    },
  };

  return where;
};

export { buildStoreUserFilters };
