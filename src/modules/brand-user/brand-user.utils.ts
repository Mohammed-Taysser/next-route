import { Prisma } from '@/generated';
import { BrandUserQueryFilter } from './brand-user.dto';

const buildBrandUserFilters = (filters: BrandUserQueryFilter): Prisma.BrandUserWhereInput => {
  const where: Prisma.BrandUserWhereInput = {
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
    stores: {
      some: {
        id: {
          in: filters.storeIds,
        },
      },
    },
  };

  return where;
};

export { buildBrandUserFilters };
