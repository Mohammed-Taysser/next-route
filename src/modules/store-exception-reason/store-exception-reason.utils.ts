import { Prisma } from '@/generated';
import { StoreExceptionReasonQueryFilter } from './store-exception-reason.dto';

const buildStoreExceptionReasonFilters = (
  filters: StoreExceptionReasonQueryFilter
): Prisma.StoreExceptionReasonWhereInput => {
  const where: Prisma.StoreExceptionReasonWhereInput = {
    name: {
      contains: filters.name,
    },
    isActive: filters.isActive,
  };

  return where;
};

export { buildStoreExceptionReasonFilters };
