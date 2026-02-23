import prisma from '@/apps/prisma';
import { StatusCodes } from 'http-status-codes';
import { ApiError } from '@/shared/http/apiError.error';
import { errorCodes } from '@/shared/http/errorCodes.constant';
import {
  StoreExceptionReasonCreateBody,
  StoreExceptionReasonQueryFilter,
  StoreExceptionReasonUpdateBody,
} from './store-exception-reason.dto';
import { buildStoreExceptionReasonFilters } from './store-exception-reason.utils';

interface GetStoreExceptionReasonListOptions {
  page: number;
  limit: number;
  filters: StoreExceptionReasonQueryFilter;
}

class StoreExceptionReasonService {
  async getStoreExceptionReasonBasicList(filters: StoreExceptionReasonQueryFilter) {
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
      }),
      prisma.storeExceptionReason.count({ where }),
    ]);
  }

  async getStoreExceptionReasonById(id: bigint) {
    return prisma.storeExceptionReason.findUnique({ where: { id } });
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
    });
  }

  async updateStoreExceptionReason(id: bigint, data: StoreExceptionReasonUpdateBody) {
    await this.getStoreExceptionReasonByIdOrThrow(id);

    return prisma.storeExceptionReason.update({
      where: { id },
      data: {
        name: data.name,
        isActive: data.isActive,
      },
    });
  }

  async deleteStoreExceptionReason(id: bigint) {
    await this.getStoreExceptionReasonByIdOrThrow(id);

    return prisma.storeExceptionReason.delete({ where: { id } });
  }
}

export default new StoreExceptionReasonService();
