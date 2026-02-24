import prisma from '@/apps/prisma';
import type { BasicListItem } from '@/shared/dto/list-options.dto';
import { ApiError } from '@/shared/http/api-error.error';
import { errorCodes } from '@/shared/http/error-codes.constant';
import { StatusCodes } from 'http-status-codes';
import {
  DeleteRiderExceptionReasonOptions,
  GetRiderExceptionReasonListOptions,
  RiderExceptionReasonCreateBody,
  RiderExceptionReasonQueryFilter,
  UpdateRiderExceptionReasonOptions,
} from './rider-exception-reason.type';
import {
  riderExceptionReasonDetailProjection,
  riderExceptionReasonListProjection,
} from './rider-exception-reason.projection';
import { buildRiderExceptionReasonFilters } from './rider-exception-reason.utils';

class RiderExceptionReasonService {
  async getRiderExceptionReasonBasicList(
    filters: RiderExceptionReasonQueryFilter
  ): Promise<BasicListItem[]> {
    const where = buildRiderExceptionReasonFilters(filters);

    return prisma.riderExceptionReason.findMany({
      select: {
        id: true,
        name: true,
      },
      where,
    });
  }

  async getRiderExceptionReasonList(options: GetRiderExceptionReasonListOptions) {
    const { page, limit, filters } = options;
    const skip = (page - 1) * limit;
    const where = buildRiderExceptionReasonFilters(filters);

    return prisma.$transaction([
      prisma.riderExceptionReason.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        where,
        select: riderExceptionReasonListProjection,
      }),
      prisma.riderExceptionReason.count({ where }),
    ]);
  }

  async getRiderExceptionReasonById(id: bigint) {
    return prisma.riderExceptionReason.findUnique({
      where: { id },
      select: riderExceptionReasonDetailProjection,
    });
  }

  async getRiderExceptionReasonByIdOrThrow(id: bigint) {
    const reason = await this.getRiderExceptionReasonById(id);

    if (!reason) {
      throw new ApiError(
        errorCodes.riderExceptionReason.notFound,
        'Rider exception reason not found',
        StatusCodes.NOT_FOUND
      );
    }

    return reason;
  }

  async createRiderExceptionReason(data: RiderExceptionReasonCreateBody) {
    return prisma.riderExceptionReason.create({
      data: {
        name: data.name,
        isActive: data.isActive,
      },
      select: riderExceptionReasonDetailProjection,
    });
  }

  async updateRiderExceptionReason(options: UpdateRiderExceptionReasonOptions) {
    const { id, data } = options;
    await this.getRiderExceptionReasonByIdOrThrow(id);

    return prisma.riderExceptionReason.update({
      where: { id },
      data: {
        name: data.name,
        isActive: data.isActive,
      },
      select: riderExceptionReasonDetailProjection,
    });
  }

  async deleteRiderExceptionReason(options: DeleteRiderExceptionReasonOptions) {
    const { id } = options;
    await this.getRiderExceptionReasonByIdOrThrow(id);

    return prisma.riderExceptionReason.delete({
      where: { id },
      select: riderExceptionReasonDetailProjection,
    });
  }
}

export default new RiderExceptionReasonService();
