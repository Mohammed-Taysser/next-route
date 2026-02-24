import prisma from '@/apps/prisma';
import type { BasicListItem } from '@/shared/dto/list-options.dto';
import { ApiError } from '@/shared/http/api-error.error';
import { errorCodes } from '@/shared/http/error-codes.constant';
import { StatusCodes } from 'http-status-codes';
import {
  DeleteStoreExceptionReasonOptions,
  GetStoreExceptionReasonListOptions,
  StoreExceptionReasonCreateBody,
  StoreExceptionReasonQueryFilter,
  UpdateStoreExceptionReasonOptions,
} from './store-exception-reason.type';
import {
  storeExceptionReasonDetailProjection,
  storeExceptionReasonListProjection,
} from './store-exception-reason.projection';
import { buildStoreExceptionReasonFilters } from './store-exception-reason.utils';

class StoreExceptionReasonService {
  async getStoreExceptionReasonBasicList(
    filters: StoreExceptionReasonQueryFilter
  ): Promise<BasicListItem[]> {
    const where = buildStoreExceptionReasonFilters(filters);

    return prisma.storeExceptionReason.findMany({
      select: {
        id: true,
        name: true,
      },
      where,
    });
  }

  async getStoreExceptionReasonList(options: GetStoreExceptionReasonListOptions) {
    const { page, limit, filters } = options;
    const skip = (page - 1) * limit;
    const where = buildStoreExceptionReasonFilters(filters);

    return prisma.$transaction([
      prisma.storeExceptionReason.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        where,
        select: storeExceptionReasonListProjection,
      }),
      prisma.storeExceptionReason.count({ where }),
    ]);
  }

  async getStoreExceptionReasonById(id: bigint) {
    return prisma.storeExceptionReason.findUnique({
      where: { id },
      select: storeExceptionReasonDetailProjection,
    });
  }

  async getStoreExceptionReasonByIdOrThrow(id: bigint) {
    const reason = await this.getStoreExceptionReasonById(id);

    if (!reason) {
      throw new ApiError(
        errorCodes.storeExceptionReason.notFound,
        'Store exception reason not found',
        StatusCodes.NOT_FOUND
      );
    }

    return reason;
  }

  async createStoreExceptionReason(data: StoreExceptionReasonCreateBody) {
    return prisma.storeExceptionReason.create({
      data: {
        name: data.name,
        isActive: data.isActive,
      },
      select: storeExceptionReasonDetailProjection,
    });
  }

  async updateStoreExceptionReason(options: UpdateStoreExceptionReasonOptions) {
    const { id, data } = options;
    await this.getStoreExceptionReasonByIdOrThrow(id);

    return prisma.storeExceptionReason.update({
      where: { id },
      data: {
        name: data.name,
        isActive: data.isActive,
      },
      select: storeExceptionReasonDetailProjection,
    });
  }

  async deleteStoreExceptionReason(options: DeleteStoreExceptionReasonOptions) {
    const { id } = options;
    await this.getStoreExceptionReasonByIdOrThrow(id);

    return prisma.storeExceptionReason.delete({
      where: { id },
      select: storeExceptionReasonDetailProjection,
    });
  }
}

export default new StoreExceptionReasonService();
