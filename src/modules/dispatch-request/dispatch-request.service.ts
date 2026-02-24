import type { BasicListItem } from '@/shared/dto/list-options.dto';
import prisma from '@/apps/prisma';
import { StatusCodes } from 'http-status-codes';
import { ApiError } from '@/shared/http/api-error.error';
import { errorCodes } from '@/shared/http/error-codes.constant';
import deleteConstraintValidationService from '@/shared/services/delete-constraint-validation.service';
import {
  DispatchRequestQueryFilter,
  GetDispatchRequestListOptions,
  DeleteDispatchRequestOptions,
} from './dispatch-request.type';
import { dispatchRequestDetailProjection, dispatchRequestListProjection } from './dispatch-request.projection';
import { buildDispatchRequestFilters } from './dispatch-request.utils';

class DispatchRequestService {
  async getDispatchRequestBasicList(filters: DispatchRequestQueryFilter): Promise<BasicListItem[]> {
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
          name: String(dispatchRequest.id),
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
        select: dispatchRequestListProjection,
      }),
      prisma.dispatchRequest.count({ where }),
    ]);
  }

  async getDispatchRequestById(id: bigint) {
    return prisma.dispatchRequest.findUnique({
      where: { id },
      select: dispatchRequestDetailProjection,
    });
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

  async deleteDispatchRequest(options: DeleteDispatchRequestOptions) {
    const { id } = options;
    await this.getDispatchRequestByIdOrThrow(id);
    await this.validateDispatchRequestCanDelete(id);

    return prisma.dispatchRequest.delete({ where: { id }, select: dispatchRequestDetailProjection });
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

  async validateDispatchRequestCanDelete(dispatchRequestId: bigint) {
    const ordersCount = await prisma.order.count({ where: { dispatchRequestId } });

    deleteConstraintValidationService.throwIfInUse('DispatchRequest', dispatchRequestId, [
      { name: 'orders', count: ordersCount },
    ]);

    return true;
  }
}

export default new DispatchRequestService();
