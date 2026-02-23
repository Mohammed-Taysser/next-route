import prisma from '@/apps/prisma';
import { DispatchRequestQueryFilter } from './dispatch-request.dto';
import { buildDispatchRequestFilters } from './dispatch-request.utils';

interface GetDispatchRequestListOptions {
  page: number;
  limit: number;
  filters: DispatchRequestQueryFilter;
}

class DispatchRequestService {
  async getDispatchRequestBasicList(filters: DispatchRequestQueryFilter) {
    const where = buildDispatchRequestFilters(filters);

    return prisma.dispatchRequest
      .findMany({
        select: {
          id: true,
        },
        where,
      })
      .then((dispatchRequests) =>
        dispatchRequests.map((dispatchRequest) => ({
          id: dispatchRequest.id,
          name: dispatchRequest.id,
        }))
      );
  }

  async getDispatchRequestList(options: GetDispatchRequestListOptions) {
    const { page, limit, filters } = options;

    const skip = (page - 1) * limit;

    const where = buildDispatchRequestFilters(filters);

    return prisma.$transaction([
      prisma.dispatchRequest.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        where,
      }),
      prisma.dispatchRequest.count({ where }),
    ]);
  }

  async getDispatchRequestById(id: bigint) {
    return prisma.dispatchRequest.findUnique({ where: { id } });
  }

  async deleteDispatchRequest(id: bigint) {
    return prisma.dispatchRequest.delete({ where: { id } });
  }

  async getDispatchRequestOrders(dispatchRequestId: bigint) {
    return prisma.dispatchRequest.findUnique({ where: { id: dispatchRequestId } }).orders();
  }

  async getDispatchRequestActiveTrip(dispatchRequestId: bigint) {
    return prisma.trip.findFirst({
      where: {
        orders: {
          some: {
            dispatchRequestId,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}

export default new DispatchRequestService();
