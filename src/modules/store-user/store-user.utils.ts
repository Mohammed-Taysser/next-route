import { Prisma } from '@/generated';
import { StoreUserQueryFilter } from './store-user.dto';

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
      isActive: filters.isActive,
    },
  };

  return where;
};

export { buildStoreUserFilters };
