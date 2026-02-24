import prisma from '@/apps/prisma';
import type { BasicListItem } from '@/shared/dto/list-options.dto';
import { ApiError } from '@/shared/http/api-error.error';
import { errorCodes } from '@/shared/http/error-codes.constant';
import deleteConstraintValidationService from '@/shared/services/delete-constraint-validation.service';
import { StatusCodes } from 'http-status-codes';
import { DeleteTripOptions, GetTripListOptions, TripQueryFilter } from './trip.type';
import { tripDetailProjection, tripListProjection } from './trip.projection';
import { buildTripFilters } from './trip.utils';

class TripService {
  async getTripBasicList(filters: TripQueryFilter): Promise<BasicListItem[]> {
    const where = buildTripFilters(filters);

    return prisma.trip
      .findMany({
        select: {
          id: true,
        },
        where,
      })
      .then((trips) => trips.map((t) => ({ id: t.id, name: String(t.id) })));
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
        select: tripListProjection,
      }),
      prisma.trip.count({ where }),
    ]);
  }

  async getTripById(id: bigint) {
    return prisma.trip.findUnique({ where: { id }, select: tripDetailProjection });
  }

  async getTripByIdOrThrow(id: bigint) {
    const trip = await this.getTripById(id);

    if (!trip) {
      throw new ApiError(errorCodes.trip.notFound, 'Trip not found', StatusCodes.NOT_FOUND);
    }

    return trip;
  }

  async deleteTrip(options: DeleteTripOptions) {
    const { id } = options;
    await this.getTripByIdOrThrow(id);
    await this.validateTripCanDelete(id);

    return prisma.trip.delete({ where: { id }, select: tripDetailProjection });
  }

  async getTripOrders(tripId: bigint) {
    await this.getTripByIdOrThrow(tripId);

    return prisma.trip.findUnique({ where: { id: tripId } }).orders();
  }

  async getTripRoutes(tripId: bigint) {
    await this.getTripByIdOrThrow(tripId);

    return prisma.trip.findUnique({ where: { id: tripId } }).tripLocations();
  }

  async validateTripCanDelete(tripId: bigint) {
    const [ordersCount, ridersCount, tripLocationsCount] = await Promise.all([
      prisma.order.count({ where: { tripId } }),
      prisma.rider.count({ where: { tripId } }),
      prisma.tripLocation.count({ where: { tripId } }),
    ]);

    deleteConstraintValidationService.throwIfInUse('Trip', tripId, [
      { name: 'orders', count: ordersCount },
      { name: 'riders', count: ridersCount },
      { name: 'tripLocations', count: tripLocationsCount },
    ]);

    return true;
  }
}

export default new TripService();
