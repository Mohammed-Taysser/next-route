import { Prisma } from '@/generated';
import { HubManagerQueryFilter } from './hub-manager.dto';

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
      isActive: filters.isActive,
    },
  };

  return where;
};

export { buildHubManagerFilters };
