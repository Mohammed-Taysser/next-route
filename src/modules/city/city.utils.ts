import { Prisma } from '@/generated';
import { toDateTimeFilter } from '@/shared/utils/prisma.utils';
import { CityQueryFilter } from './city.type';

const buildCityFilters = (filters: CityQueryFilter): Prisma.CityWhereInput => {
  const where: Prisma.CityWhereInput = {
    name: {
      contains: filters.name,
      mode: 'insensitive',
    },
    createdAt: toDateTimeFilter(filters.createdAt),

    isActive: filters.isActive,
  };

  return where;
};

export { buildCityFilters };
