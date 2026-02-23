import { Prisma } from '@/generated';
import { ZoneQueryFilter } from './zone.dto';

const buildZoneFilters = (filters: ZoneQueryFilter): Prisma.ZoneWhereInput => {
  const where: Prisma.ZoneWhereInput = {
    name: {
      contains: filters.name,
    },

    cityId: filters.cityId,

    isActive: filters.isActive,
  };

  return where;
};

export { buildZoneFilters };
