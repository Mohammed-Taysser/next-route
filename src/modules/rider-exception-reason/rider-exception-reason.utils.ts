import { Prisma } from '@/generated';
import { RiderExceptionReasonQueryFilter } from './rider-exception-reason.dto';

const buildRiderExceptionReasonFilters = (
  filters: RiderExceptionReasonQueryFilter
): Prisma.RiderExceptionReasonWhereInput => {
  const where: Prisma.RiderExceptionReasonWhereInput = {
    name: {
      contains: filters.name,
    },
    isActive: filters.isActive,
  };

  return where;
};

export { buildRiderExceptionReasonFilters };
