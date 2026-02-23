import { Prisma } from '@/generated';
import { CityQueryFilter } from './city.dto';

const buildCityFilters = (filters: CityQueryFilter): Prisma.CityWhereInput => {
  const where: Prisma.CityWhereInput = {
    name: {
      contains: filters.name,
    },

    isActive: filters.isActive,
  };

  return where;
};

export { buildCityFilters };
