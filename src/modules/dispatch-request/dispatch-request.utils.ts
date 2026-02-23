import { Prisma } from '@/generated';
import { toDateTimeFilter } from '@/shared/utils/prisma.utils';
import { DispatchRequestQueryFilter } from './dispatch-request.type';

const buildDispatchRequestFilters = (
  filters: DispatchRequestQueryFilter
): Prisma.DispatchRequestWhereInput => {
  const where: Prisma.DispatchRequestWhereInput = {
    createdAt: toDateTimeFilter(filters.createdAt),
    acceptedAt: toDateTimeFilter(filters.acceptedAt),
    status: {
      in: filters.status,
    },
  };

  return where;
};

export { buildDispatchRequestFilters };
