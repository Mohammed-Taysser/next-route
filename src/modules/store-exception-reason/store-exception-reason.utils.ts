import { Prisma } from '@/generated';
import { toDateTimeFilter } from '@/shared/utils/prisma.utils';
import { StoreExceptionReasonQueryFilter } from './store-exception-reason.type';

const buildStoreExceptionReasonFilters = (
  filters: StoreExceptionReasonQueryFilter
): Prisma.StoreExceptionReasonWhereInput => {
  const where: Prisma.StoreExceptionReasonWhereInput = {
    name: {
      contains: filters.name,
      mode: 'insensitive',
    },
    createdAt: toDateTimeFilter(filters.createdAt),
    isActive: filters.isActive,
  };

  return where;
};

export { buildStoreExceptionReasonFilters };
