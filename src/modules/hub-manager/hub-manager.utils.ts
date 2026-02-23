import { Prisma } from '@/generated';
import { toDateTimeFilter } from '@/shared/utils/prisma.utils';
import { HubManagerQueryFilter } from './hub-manager.type';

const buildHubManagerFilters = (filters: HubManagerQueryFilter): Prisma.HubManagerWhereInput => {
  const where: Prisma.HubManagerWhereInput = {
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

export { buildHubManagerFilters };
