import prisma from '@/apps/prisma';
import { StatusCodes } from 'http-status-codes';
import { ApiError } from '@/shared/http/apiError.error';
import { errorCodes } from '@/shared/http/errorCodes.constant';
import {
  RiderExceptionReasonCreateBody,
  RiderExceptionReasonQueryFilter,
  RiderExceptionReasonUpdateBody,
} from './rider-exception-reason.dto';
import { buildRiderExceptionReasonFilters } from './rider-exception-reason.utils';

interface GetRiderExceptionReasonListOptions {
  page: number;
  limit: number;
  filters: RiderExceptionReasonQueryFilter;
}

class RiderExceptionReasonService {
  async getRiderExceptionReasonBasicList(filters: RiderExceptionReasonQueryFilter) {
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
      }),
      prisma.riderExceptionReason.count({ where }),
    ]);
  }

  async getRiderExceptionReasonById(id: bigint) {
    return prisma.riderExceptionReason.findUnique({ where: { id } });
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
    });
  }

  async updateRiderExceptionReason(id: bigint, data: RiderExceptionReasonUpdateBody) {
    await this.getRiderExceptionReasonByIdOrThrow(id);

    return prisma.riderExceptionReason.update({
      where: { id },
      data: {
        name: data.name,
        isActive: data.isActive,
      },
    });
  }

  async deleteRiderExceptionReason(id: bigint) {
    await this.getRiderExceptionReasonByIdOrThrow(id);

    return prisma.riderExceptionReason.delete({ where: { id } });
  }
}

export default new RiderExceptionReasonService();
