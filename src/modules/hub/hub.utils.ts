import { Prisma } from '@/generated';
import { toDateTimeFilter } from '@/shared/utils/prisma.utils';
import { HubQueryFilter } from './hub.type';

const buildHubFilters = (filters: HubQueryFilter): Prisma.HubWhereInput => {
  const where: Prisma.HubWhereInput = {
    name: {
      contains: filters.name,
      mode: 'insensitive',
    },
    isActive: filters.isActive,

    createdAt: toDateTimeFilter(filters.createdAt),

    latitude: filters.latitude,
    longitude: filters.longitude,

    zoneId: filters.zoneId,

    hubManager: {
      some: {
        id: {
          in: filters.hubManagerIds,
        },
      },
    },

    servedZones: {
      some: {
        zoneId: {
          in: filters.servedZoneIds,
        },
      },
    },
  };

  return where;
};

export { buildHubFilters };
