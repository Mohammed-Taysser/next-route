import prisma from '@/apps/prisma';
import { StatusCodes } from 'http-status-codes';
import { ApiError } from '@/shared/http/apiError.error';
import { errorCodes } from '@/shared/http/errorCodes.constant';
import {
  RiderCreateBody,
  RiderQueryFilter,
  RiderShiftBreakCreateBody,
  RiderShiftBreakQueryFilter,
  RiderShiftBreakUpdateBody,
  RiderShiftCreateBody,
  RiderShiftOvertimeQueryFilter,
  RiderShiftOvertimeCreateBody,
  RiderShiftOvertimeUpdateBody,
  RiderShiftQueryFilter,
  RiderShiftUpdateBody,
  RiderUpdateBody,
} from './rider.dto';
import { buildRiderFilters } from './rider.utils';
import tokenService from '@/shared/services/token.service';
import { connectIfExists, toDateTimeFilter } from '@/shared/utils/prisma.utils';

interface GetRiderListOptions {
  page: number;
  limit: number;
  filters: RiderQueryFilter;
}

interface GetRiderShiftListOptions {
  riderId: bigint;
  page: number;
  limit: number;
  filters: RiderShiftQueryFilter;
}

interface GetRiderShiftOvertimeListOptions {
  riderId: bigint;
  riderShiftId: bigint;
  page: number;
  limit: number;
  filters: RiderShiftOvertimeQueryFilter;
}

interface GetRiderShiftBreakListOptions {
  riderId: bigint;
  riderShiftId: bigint;
  page: number;
  limit: number;
  filters: RiderShiftBreakQueryFilter;
}

class RiderService {
  private getDurationInHours(startedAt: Date, endedAt: Date) {
    return Math.max(0, (endedAt.getTime() - startedAt.getTime()) / (1000 * 60 * 60));
  }

  private ensureValidRange(startedAt: Date, endedAt: Date) {
    if (endedAt < startedAt) {
      throw new ApiError(
        errorCodes.common.validationError,
        'endedAt must be greater than or equal to startedAt',
        StatusCodes.BAD_REQUEST
      );
    }
  }

  async getRiderBasicList(filters: RiderQueryFilter) {
    const where = buildRiderFilters(filters);

    return prisma.rider
      .findMany({
        select: {
          id: true,
          user: {
            select: {
              id: true,
              name: true,
            },
          },
        },
        where,
      })
      .then((riders) =>
        riders.map((r) => ({
          id: r.id,
          name: r.user.name,
        }))
      );
  }

  async getRiderList(options: GetRiderListOptions) {
    const { page, limit, filters } = options;

    const skip = (page - 1) * limit;

    const where = buildRiderFilters(filters);

    return prisma.$transaction([
      prisma.rider.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        where,
        include: {
          user: true,
        },
      }),
      prisma.rider.count({ where }),
    ]);
  }

  async getRiderById(id: bigint) {
    return prisma.rider.findUnique({ where: { id } });
  }

  async getRiderByIdOrThrow(id: bigint) {
    const rider = await this.getRiderById(id);

    if (!rider) {
      throw new ApiError(errorCodes.rider.notFound, 'Rider not found', StatusCodes.NOT_FOUND);
    }

    return rider;
  }

  async createRider(data: RiderCreateBody) {
    await this.validateHubExist(data.hubId);

    const hashedPassword = await tokenService.hash(data.password);

    return prisma.rider.create({
      data: {
        hrCode: data.hrCode,
        nationalityId: data.nationalityId,
        hiringDate: data.hiringDate,

        hub: {
          connect: { id: data.hubId },
        },

        user: {
          create: {
            email: data.email,
            name: data.name,
            password: hashedPassword,
            role: data.role,
            phone: data.phone,
          },
        },
      },
    });
  }

  async updateRider(id: bigint, data: RiderUpdateBody) {
    await this.getRiderByIdOrThrow(id);

    if (data.hubId) {
      await this.validateHubExist(data.hubId);
    }

    return prisma.rider.update({
      where: { id },
      data: {
        hrCode: data.hrCode,
        hiringDate: data.hiringDate,
        nationalityId: data.nationalityId,

        hub: connectIfExists(data.hubId),

        user: {
          update: {
            email: data.email,
            name: data.name,
            phone: data.phone,
          },
        },
      },
    });
  }

  async deleteRider(id: bigint) {
    await this.getRiderByIdOrThrow(id);

    return prisma.rider.delete({ where: { id } });
  }

  async createRiderShift(riderId: bigint, data: RiderShiftCreateBody) {
    await this.getRiderByIdOrThrow(riderId);
    this.ensureValidRange(data.startedAt, data.endedAt);

    return prisma.riderShift.create({
      data: {
        riderId,
        startedAt: data.startedAt,
        endedAt: data.endedAt,
        duration: data.duration ?? this.getDurationInHours(data.startedAt, data.endedAt),
      },
    });
  }

  async getRiderShiftList(options: GetRiderShiftListOptions) {
    const { riderId, page, limit, filters } = options;

    await this.getRiderByIdOrThrow(riderId);

    const skip = (page - 1) * limit;

    const where = {
      riderId,
      startedAt: toDateTimeFilter(filters.startedAt),
      endedAt: toDateTimeFilter(filters.endedAt),
      createdAt: toDateTimeFilter(filters.createdAt),
    };

    return prisma.$transaction([
      prisma.riderShift.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        where,
      }),
      prisma.riderShift.count({ where }),
    ]);
  }

  async getRiderShiftById(riderId: bigint, riderShiftId: bigint) {
    return prisma.riderShift.findFirst({
      where: {
        id: riderShiftId,
        riderId,
      },
    });
  }

  async getRiderShiftByIdOrThrow(riderId: bigint, riderShiftId: bigint) {
    await this.getRiderByIdOrThrow(riderId);

    const riderShift = await this.getRiderShiftById(riderId, riderShiftId);

    if (!riderShift) {
      throw new ApiError(
        errorCodes.riderShift.notFound,
        'Rider shift not found',
        StatusCodes.NOT_FOUND
      );
    }

    return riderShift;
  }

  async updateRiderShift(riderId: bigint, riderShiftId: bigint, data: RiderShiftUpdateBody) {
    const riderShift = await this.getRiderShiftByIdOrThrow(riderId, riderShiftId);

    const startedAt = data.startedAt ?? riderShift.startedAt;
    const endedAt = data.endedAt ?? riderShift.endedAt;

    this.ensureValidRange(startedAt, endedAt);

    return prisma.riderShift.update({
      where: { id: riderShiftId },
      data: {
        startedAt: data.startedAt,
        endedAt: data.endedAt,
        duration:
          data.duration ??
          (data.startedAt || data.endedAt ? this.getDurationInHours(startedAt, endedAt) : undefined),
      },
    });
  }

  async deleteRiderShift(riderId: bigint, riderShiftId: bigint) {
    await this.getRiderShiftByIdOrThrow(riderId, riderShiftId);

    return prisma.riderShift.delete({ where: { id: riderShiftId } });
  }

  async createRiderShiftOvertime(
    riderId: bigint,
    riderShiftId: bigint,
    data: RiderShiftOvertimeCreateBody
  ) {
    await this.getRiderShiftByIdOrThrow(riderId, riderShiftId);
    this.ensureValidRange(data.startedAt, data.endedAt);

    return prisma.riderShiftOvertime.create({
      data: {
        riderShiftId,
        startedAt: data.startedAt,
        endedAt: data.endedAt,
        duration: data.duration ?? this.getDurationInHours(data.startedAt, data.endedAt),
      },
    });
  }

  async getRiderShiftOvertimeList(options: GetRiderShiftOvertimeListOptions) {
    const { riderId, riderShiftId, page, limit, filters } = options;

    await this.getRiderShiftByIdOrThrow(riderId, riderShiftId);

    const skip = (page - 1) * limit;

    const where = {
      riderShiftId,
      startedAt: toDateTimeFilter(filters.startedAt),
      endedAt: toDateTimeFilter(filters.endedAt),
      createdAt: toDateTimeFilter(filters.createdAt),
    };

    return prisma.$transaction([
      prisma.riderShiftOvertime.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        where,
      }),
      prisma.riderShiftOvertime.count({ where }),
    ]);
  }

  async getRiderShiftOvertimeById(riderId: bigint, riderShiftId: bigint, riderShiftOvertimeId: bigint) {
    return prisma.riderShiftOvertime.findFirst({
      where: {
        id: riderShiftOvertimeId,
        riderShiftId,
        riderShift: {
          riderId,
        },
      },
    });
  }

  async getRiderShiftOvertimeByIdOrThrow(
    riderId: bigint,
    riderShiftId: bigint,
    riderShiftOvertimeId: bigint
  ) {
    await this.getRiderShiftByIdOrThrow(riderId, riderShiftId);

    const riderShiftOvertime = await this.getRiderShiftOvertimeById(
      riderId,
      riderShiftId,
      riderShiftOvertimeId
    );

    if (!riderShiftOvertime) {
      throw new ApiError(
        errorCodes.riderShiftOvertime.notFound,
        'Rider shift overtime not found',
        StatusCodes.NOT_FOUND
      );
    }

    return riderShiftOvertime;
  }

  async updateRiderShiftOvertime(
    riderId: bigint,
    riderShiftId: bigint,
    riderShiftOvertimeId: bigint,
    data: RiderShiftOvertimeUpdateBody
  ) {
    const riderShiftOvertime = await this.getRiderShiftOvertimeByIdOrThrow(
      riderId,
      riderShiftId,
      riderShiftOvertimeId
    );

    const startedAt = data.startedAt ?? riderShiftOvertime.startedAt;
    const endedAt = data.endedAt ?? riderShiftOvertime.endedAt;

    this.ensureValidRange(startedAt, endedAt);

    return prisma.riderShiftOvertime.update({
      where: { id: riderShiftOvertimeId },
      data: {
        startedAt: data.startedAt,
        endedAt: data.endedAt,
        duration:
          data.duration ??
          (data.startedAt || data.endedAt ? this.getDurationInHours(startedAt, endedAt) : undefined),
      },
    });
  }

  async deleteRiderShiftOvertime(riderId: bigint, riderShiftId: bigint, riderShiftOvertimeId: bigint) {
    await this.getRiderShiftOvertimeByIdOrThrow(riderId, riderShiftId, riderShiftOvertimeId);

    return prisma.riderShiftOvertime.delete({ where: { id: riderShiftOvertimeId } });
  }

  async createRiderShiftBreak(riderId: bigint, riderShiftId: bigint, data: RiderShiftBreakCreateBody) {
    await this.getRiderShiftByIdOrThrow(riderId, riderShiftId);
    this.ensureValidRange(data.startedAt, data.endedAt);

    return prisma.riderShiftBreak.create({
      data: {
        riderShiftId,
        startedAt: data.startedAt,
        endedAt: data.endedAt,
        duration: data.duration ?? this.getDurationInHours(data.startedAt, data.endedAt),
      },
    });
  }

  async getRiderShiftBreakList(options: GetRiderShiftBreakListOptions) {
    const { riderId, riderShiftId, page, limit, filters } = options;

    await this.getRiderShiftByIdOrThrow(riderId, riderShiftId);

    const skip = (page - 1) * limit;

    const where = {
      riderShiftId,
      startedAt: toDateTimeFilter(filters.startedAt),
      endedAt: toDateTimeFilter(filters.endedAt),
      createdAt: toDateTimeFilter(filters.createdAt),
    };

    return prisma.$transaction([
      prisma.riderShiftBreak.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        where,
      }),
      prisma.riderShiftBreak.count({ where }),
    ]);
  }

  async getRiderShiftBreakById(riderId: bigint, riderShiftId: bigint, riderShiftBreakId: bigint) {
    return prisma.riderShiftBreak.findFirst({
      where: {
        id: riderShiftBreakId,
        riderShiftId,
        riderShift: {
          riderId,
        },
      },
    });
  }

  async getRiderShiftBreakByIdOrThrow(riderId: bigint, riderShiftId: bigint, riderShiftBreakId: bigint) {
    await this.getRiderShiftByIdOrThrow(riderId, riderShiftId);

    const riderShiftBreak = await this.getRiderShiftBreakById(riderId, riderShiftId, riderShiftBreakId);

    if (!riderShiftBreak) {
      throw new ApiError(
        errorCodes.riderShiftBreak.notFound,
        'Rider shift break not found',
        StatusCodes.NOT_FOUND
      );
    }

    return riderShiftBreak;
  }

  async updateRiderShiftBreak(
    riderId: bigint,
    riderShiftId: bigint,
    riderShiftBreakId: bigint,
    data: RiderShiftBreakUpdateBody
  ) {
    const riderShiftBreak = await this.getRiderShiftBreakByIdOrThrow(
      riderId,
      riderShiftId,
      riderShiftBreakId
    );

    const startedAt = data.startedAt ?? riderShiftBreak.startedAt;
    const endedAt = data.endedAt ?? riderShiftBreak.endedAt;

    this.ensureValidRange(startedAt, endedAt);

    return prisma.riderShiftBreak.update({
      where: { id: riderShiftBreakId },
      data: {
        startedAt: data.startedAt,
        endedAt: data.endedAt,
        duration:
          data.duration ??
          (data.startedAt || data.endedAt ? this.getDurationInHours(startedAt, endedAt) : undefined),
      },
    });
  }

  async deleteRiderShiftBreak(riderId: bigint, riderShiftId: bigint, riderShiftBreakId: bigint) {
    await this.getRiderShiftBreakByIdOrThrow(riderId, riderShiftId, riderShiftBreakId);

    return prisma.riderShiftBreak.delete({ where: { id: riderShiftBreakId } });
  }

  async validateHubExist(hubId: bigint) {
    const hub = await prisma.hub.findUnique({
      where: { id: hubId },
      select: { id: true, isActive: true },
    });

    if (!hub) {
      throw new ApiError(errorCodes.hub.notFound, `Invalid hub ID: ${hubId}`, StatusCodes.NOT_FOUND);
    }

    if (!hub.isActive) {
      throw new ApiError(errorCodes.hub.inactive, `Inactive hub ID: ${hubId}`, StatusCodes.BAD_REQUEST);
    }

    return true;
  }
}

export default new RiderService();
