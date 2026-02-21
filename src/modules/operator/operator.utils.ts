import { Prisma } from '@/generated';
import { OperatorQueryFilter } from './operator.dto';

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
      isActive: filters.isActive,
    },
  };

  return where;
};

export { buildOperatorFilters };
