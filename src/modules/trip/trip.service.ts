import prisma from '@/apps/prisma';
import { StatusCodes } from 'http-status-codes';
import { ApiError } from '@/shared/http/apiError.error';
import { errorCodes } from '@/shared/http/errorCodes.constant';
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

  async getTripByIdOrThrow(id: bigint) {
    const trip = await this.getTripById(id);

    if (!trip) {
      throw new ApiError(errorCodes.trip.notFound, 'Trip not found', StatusCodes.NOT_FOUND);
    }

    return trip;
  }

  async deleteTrip(id: bigint) {
    await this.getTripByIdOrThrow(id);

    return prisma.trip.delete({ where: { id } });
  }

  async getTripOrders(tripId: bigint) {
    await this.getTripByIdOrThrow(tripId);

    return prisma.trip.findUnique({ where: { id: tripId } }).orders();
  }

  async getTripRoutes(tripId: bigint) {
    await this.getTripByIdOrThrow(tripId);

    return prisma.trip.findUnique({ where: { id: tripId } }).tripLocations();
  }
}

export default new TripService();
