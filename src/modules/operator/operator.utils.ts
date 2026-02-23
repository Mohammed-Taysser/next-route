import { Prisma } from '@/generated';
import { toDateTimeFilter } from '@/shared/utils/prisma.utils';
import { OperatorQueryFilter } from './operator.type';

const buildOperatorFilters = (filters: OperatorQueryFilter): Prisma.OperatorWhereInput => {
  const where: Prisma.OperatorWhereInput = {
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

export { buildOperatorFilters };
