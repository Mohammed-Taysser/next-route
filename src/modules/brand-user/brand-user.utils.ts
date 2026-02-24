import { Prisma } from '@/generated';
import { toDateTimeFilter } from '@/shared/utils/prisma.utils';
import { BrandUserQueryFilter } from './brand-user.type';

const buildBrandUserFilters = (filters: BrandUserQueryFilter): Prisma.BrandUserWhereInput => {
  const where: Prisma.BrandUserWhereInput = {
    brandId: filters.brandId,
    user: {
      name: {
        contains: filters.name,
        mode: 'insensitive',
      },
      email: {
        contains: filters.email,
        mode: 'insensitive',
      },
      phone: {
        contains: filters.phone,
        mode: 'insensitive',
      },
      createdAt: toDateTimeFilter(filters.createdAt),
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
