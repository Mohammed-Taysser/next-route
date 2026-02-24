import { Prisma } from '@/generated';
import { toDateTimeFilter } from '@/shared/utils/prisma.utils';
import { ZoneQueryFilter } from './zone.type';

const buildZoneFilters = (filters: ZoneQueryFilter): Prisma.ZoneWhereInput => {
  const where: Prisma.ZoneWhereInput = {
    name: {
      contains: filters.name,
      mode: 'insensitive',
    },

    cityId: filters.cityId,
    createdAt: toDateTimeFilter(filters.createdAt),

    isActive: filters.isActive,
  };

  return where;
};

export { buildZoneFilters };
