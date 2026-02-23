import { Prisma } from '@/generated';
import { TripQueryFilter } from './trip.type';
import { toDateTimeFilter } from '@/shared/utils/prisma.utils';

const buildTripFilters = (filters: TripQueryFilter): Prisma.TripWhereInput => {
  const where: Prisma.TripWhereInput = {
    createdAt: toDateTimeFilter(filters.createdAt),
    endedAt: toDateTimeFilter(filters.endedAt),
    startedAt: toDateTimeFilter(filters.startedAt),
    status: {
      in: filters.status,
    },
  };

  return where;
};

export { buildTripFilters };
