import { Prisma } from '@/generated';
import { toDateTimeFilter } from '@/shared/utils/prisma.utils';
import { RiderQueryFilter } from './rider.type';

const buildRiderFilters = (filters: RiderQueryFilter): Prisma.RiderWhereInput => {
  const where: Prisma.RiderWhereInput = {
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
    nationalityId: filters.nationalityId,
    createdAt: toDateTimeFilter(filters.createdAt),
    hiringDate: toDateTimeFilter(filters.hiringDate),
  };

  return where;
};

export { buildRiderFilters };
