import { Prisma } from '@/generated';
import { toDateTimeFilter } from '@/shared/utils/prisma.utils';
import { RiderExceptionReasonQueryFilter } from './rider-exception-reason.type';

const buildRiderExceptionReasonFilters = (
  filters: RiderExceptionReasonQueryFilter
): Prisma.RiderExceptionReasonWhereInput => {
  const where: Prisma.RiderExceptionReasonWhereInput = {
    name: {
      contains: filters.name,
      mode: 'insensitive',
    },
    createdAt: toDateTimeFilter(filters.createdAt),
    isActive: filters.isActive,
  };

  return where;
};

export { buildRiderExceptionReasonFilters };
