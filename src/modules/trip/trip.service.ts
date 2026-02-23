import prisma from '@/apps/prisma';
import { TripQueryFilter } from './trip.dto';
import { buildTripFilters } from './trip.utils';

interface GetTripListOptions {
  page: number;
  limit: number;
  filters: TripQueryFilter;
}

class TripService {
  async getTripBasicList(filters: TripQueryFilter) {
    const where = buildTripFilters(filters);

    return prisma.trip
      .findMany({
        select: {
          id: true,
        },
        where,
      })
      .then((trips) => trips.map((t) => ({ id: t.id, name: t.id })));
  }

  async getTripList(options: GetTripListOptions) {
    const { page, limit, filters } = options;

    const skip = (page - 1) * limit;

    const where = buildTripFilters(filters);

    return prisma.$transaction([
      prisma.trip.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        where,
      }),
      prisma.trip.count({ where }),
    ]);
  }

  async getTripById(id: bigint) {
    return prisma.trip.findUnique({ where: { id } });
  }

  async deleteTrip(id: bigint) {
    return prisma.trip.delete({ where: { id } });
  }

  async getTripOrders(tripId: bigint) {
    return prisma.trip.findUnique({ where: { id: tripId } }).orders();
  }

  async getTripRoutes(tripId: bigint) {
    return prisma.trip.findUnique({ where: { id: tripId } }).tripLocations();
  }
}

export default new TripService();
