import prisma from '@/apps/prisma';
import { StatusCodes } from 'http-status-codes';
import { ApiError } from '@/shared/http/apiError.error';
import { errorCodes } from '@/shared/http/errorCodes.constant';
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

  async getDispatchRequestByIdOrThrow(id: bigint) {
    const dispatchRequest = await this.getDispatchRequestById(id);

    if (!dispatchRequest) {
      throw new ApiError(
        errorCodes.dispatchRequest.notFound,
        'Dispatch request not found',
        StatusCodes.NOT_FOUND
      );
    }

    return dispatchRequest;
  }

  async deleteDispatchRequest(id: bigint) {
    await this.getDispatchRequestByIdOrThrow(id);

    return prisma.dispatchRequest.delete({ where: { id } });
  }

  async getDispatchRequestOrders(dispatchRequestId: bigint) {
    await this.getDispatchRequestByIdOrThrow(dispatchRequestId);

    return prisma.dispatchRequest.findUnique({ where: { id: dispatchRequestId } }).orders();
  }

  async getDispatchRequestActiveTrip(dispatchRequestId: bigint) {
    await this.getDispatchRequestByIdOrThrow(dispatchRequestId);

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
