import prisma from '@/apps/prisma';
import type { BasicListItem } from '@/shared/dto/list-options.dto';
import { ApiError } from '@/shared/http/api-error.error';
import { errorCodes } from '@/shared/http/error-codes.constant';
import deleteConstraintValidationService from '@/shared/services/delete-constraint-validation.service';
import tokenService from '@/shared/services/token.service';
import userService from '@/shared/services/user.service';
import { connectIfExists, toDateTimeFilter } from '@/shared/utils/prisma.utils';
import { StatusCodes } from 'http-status-codes';
import {
  CreateRiderShiftBreakOptions,
  CreateRiderShiftOptions,
  CreateRiderShiftOvertimeOptions,
  DeleteRiderOptions,
  DeleteRiderShiftBreakOptions,
  DeleteRiderShiftOptions,
  DeleteRiderShiftOvertimeOptions,
  GetRiderListOptions,
  GetRiderShiftBreakListOptions,
  GetRiderShiftListOptions,
  GetRiderShiftOvertimeListOptions,
  RiderCreateBody,
  RiderQueryFilter,
  UpdateRiderOptions,
  UpdateRiderShiftBreakOptions,
  UpdateRiderShiftOptions,
  UpdateRiderShiftOvertimeOptions,
} from './rider.type';
import {
  riderDetailProjection,
  riderListProjection,
  riderShiftBreakDetailProjection,
  riderShiftBreakListProjection,
  riderShiftDetailProjection,
  riderShiftListProjection,
  riderShiftOvertimeDetailProjection,
  riderShiftOvertimeListProjection,
} from './rider.projection';
import { buildRiderFilters } from './rider.utils';

class RiderService {
  private getDurationInHours(startedAt: Date, endedAt: Date) {
    return Math.max(0, (endedAt.getTime() - startedAt.getTime()) / (1000 * 60 * 60));
  }

  async getRiderBasicList(filters: RiderQueryFilter): Promise<BasicListItem[]> {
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

    return prisma
      .$transaction([
        prisma.rider.findMany({
          skip,
          take: limit,
          orderBy: { createdAt: 'desc' },
          where,
          select: riderListProjection,
        }),
        prisma.rider.count({ where }),
      ])
      .then(
        ([riders, total]) =>
          [
            riders.map((rider) => ({
              id: rider.id,
              userId: rider.userId,
              hubId: rider.hubId,
              hrCode: rider.hrCode,
              isAvailable: rider.isAvailable,
              hiringDate: rider.hiringDate,
              name: rider.user.name,
              email: rider.user.email,
              phone: rider.user.phone,
              isActive: rider.user.isActive,
              createdAt: rider.createdAt,
            })),
            total,
          ] as const
      );
  }

  async getRiderById(id: bigint) {
    return prisma.rider.findUnique({ where: { id }, select: riderDetailProjection });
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
    await userService.validateCreateUserEmailUnique(data.email);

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
      select: riderDetailProjection,
    });
  }

  async updateRider(options: UpdateRiderOptions) {
    const { id, data } = options;
    const rider = await this.getRiderByIdOrThrow(id);

    if (data.hubId) {
      await this.validateHubExist(data.hubId);
    }

    if (data.email) {
      await userService.validateUpdateUserEmailUnique({
        email: data.email,
        userId: rider.userId,
      });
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
      select: riderDetailProjection,
    });
  }

  async deleteRider(options: DeleteRiderOptions) {
    const { id } = options;
    await this.getRiderByIdOrThrow(id);
    await this.validateRiderCanDelete(id);

    return prisma.rider.delete({ where: { id }, select: riderDetailProjection });
  }

  async createRiderShift(options: CreateRiderShiftOptions) {
    const { riderId, data } = options;

    await this.getRiderByIdOrThrow(riderId);
    await this.validateRiderShiftStartedAtUnique(data.startedAt);

    return prisma.riderShift.create({
      data: {
        riderId,
        startedAt: data.startedAt,
        endedAt: data.endedAt,
        duration: data.duration ?? this.getDurationInHours(data.startedAt, data.endedAt),
      },
      select: riderShiftDetailProjection,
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
        select: riderShiftListProjection,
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
      select: riderShiftDetailProjection,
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

  async updateRiderShift(options: UpdateRiderShiftOptions) {
    const { riderId, riderShiftId, data } = options;

    const riderShift = await this.getRiderShiftByIdOrThrow(riderId, riderShiftId);

    const startedAt = data.startedAt ?? riderShift.startedAt;
    const endedAt = data.endedAt ?? riderShift.endedAt;

    await this.validateRiderShiftStartedAtUnique(startedAt, riderShiftId);

    return prisma.riderShift.update({
      where: { id: riderShiftId },
      data: {
        startedAt: data.startedAt,
        endedAt: data.endedAt,
        duration:
          data.duration ??
          (data.startedAt || data.endedAt
            ? this.getDurationInHours(startedAt, endedAt)
            : undefined),
      },
      select: riderShiftDetailProjection,
    });
  }

  async deleteRiderShift(options: DeleteRiderShiftOptions) {
    const { riderId, riderShiftId } = options;

    await this.getRiderShiftByIdOrThrow(riderId, riderShiftId);
    await this.validateRiderShiftCanDelete(riderShiftId);

    return prisma.riderShift.delete({
      where: { id: riderShiftId },
      select: riderShiftDetailProjection,
    });
  }

  async createRiderShiftOvertime(options: CreateRiderShiftOvertimeOptions) {
    const { riderId, riderShiftId, data } = options;

    await this.getRiderShiftByIdOrThrow(riderId, riderShiftId);

    return prisma.riderShiftOvertime.create({
      data: {
        riderShiftId,
        startedAt: data.startedAt,
        endedAt: data.endedAt,
        duration: data.duration ?? this.getDurationInHours(data.startedAt, data.endedAt),
      },
      select: riderShiftOvertimeDetailProjection,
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
        select: riderShiftOvertimeListProjection,
      }),
      prisma.riderShiftOvertime.count({ where }),
    ]);
  }

  async getRiderShiftOvertimeById(
    riderId: bigint,
    riderShiftId: bigint,
    riderShiftOvertimeId: bigint
  ) {
    return prisma.riderShiftOvertime.findFirst({
      where: {
        id: riderShiftOvertimeId,
        riderShiftId,
        riderShift: {
          riderId,
        },
      },
      select: riderShiftOvertimeDetailProjection,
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

  async updateRiderShiftOvertime(options: UpdateRiderShiftOvertimeOptions) {
    const { riderId, riderShiftId, riderShiftOvertimeId, data } = options;

    const riderShiftOvertime = await this.getRiderShiftOvertimeByIdOrThrow(
      riderId,
      riderShiftId,
      riderShiftOvertimeId
    );

    const startedAt = data.startedAt ?? riderShiftOvertime.startedAt;
    const endedAt = data.endedAt ?? riderShiftOvertime.endedAt;

    return prisma.riderShiftOvertime.update({
      where: { id: riderShiftOvertimeId },
      data: {
        startedAt: data.startedAt,
        endedAt: data.endedAt,
        duration:
          data.duration ??
          (data.startedAt || data.endedAt
            ? this.getDurationInHours(startedAt, endedAt)
            : undefined),
      },
      select: riderShiftOvertimeDetailProjection,
    });
  }

  async deleteRiderShiftOvertime(options: DeleteRiderShiftOvertimeOptions) {
    const { riderId, riderShiftId, riderShiftOvertimeId } = options;

    await this.getRiderShiftOvertimeByIdOrThrow(riderId, riderShiftId, riderShiftOvertimeId);

    return prisma.riderShiftOvertime.delete({
      where: { id: riderShiftOvertimeId },
      select: riderShiftOvertimeDetailProjection,
    });
  }

  async createRiderShiftBreak(options: CreateRiderShiftBreakOptions) {
    const { riderId, riderShiftId, data } = options;

    await this.getRiderShiftByIdOrThrow(riderId, riderShiftId);

    return prisma.riderShiftBreak.create({
      data: {
        riderShiftId,
        startedAt: data.startedAt,
        endedAt: data.endedAt,
        duration: data.duration ?? this.getDurationInHours(data.startedAt, data.endedAt),
      },
      select: riderShiftBreakDetailProjection,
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
        select: riderShiftBreakListProjection,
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
      select: riderShiftBreakDetailProjection,
    });
  }

  async getRiderShiftBreakByIdOrThrow(
    riderId: bigint,
    riderShiftId: bigint,
    riderShiftBreakId: bigint
  ) {
    await this.getRiderShiftByIdOrThrow(riderId, riderShiftId);

    const riderShiftBreak = await this.getRiderShiftBreakById(
      riderId,
      riderShiftId,
      riderShiftBreakId
    );

    if (!riderShiftBreak) {
      throw new ApiError(
        errorCodes.riderShiftBreak.notFound,
        'Rider shift break not found',
        StatusCodes.NOT_FOUND
      );
    }

    return riderShiftBreak;
  }

  async updateRiderShiftBreak(options: UpdateRiderShiftBreakOptions) {
    const { riderId, riderShiftId, riderShiftBreakId, data } = options;

    const riderShiftBreak = await this.getRiderShiftBreakByIdOrThrow(
      riderId,
      riderShiftId,
      riderShiftBreakId
    );

    const startedAt = data.startedAt ?? riderShiftBreak.startedAt;
    const endedAt = data.endedAt ?? riderShiftBreak.endedAt;

    return prisma.riderShiftBreak.update({
      where: { id: riderShiftBreakId },
      data: {
        startedAt: data.startedAt,
        endedAt: data.endedAt,
        duration:
          data.duration ??
          (data.startedAt || data.endedAt
            ? this.getDurationInHours(startedAt, endedAt)
            : undefined),
      },
      select: riderShiftBreakDetailProjection,
    });
  }

  async deleteRiderShiftBreak(options: DeleteRiderShiftBreakOptions) {
    const { riderId, riderShiftId, riderShiftBreakId } = options;

    await this.getRiderShiftBreakByIdOrThrow(riderId, riderShiftId, riderShiftBreakId);

    return prisma.riderShiftBreak.delete({
      where: { id: riderShiftBreakId },
      select: riderShiftBreakDetailProjection,
    });
  }

  async validateHubExist(hubId: bigint) {
    const hub = await prisma.hub.findUnique({
      where: { id: hubId },
      select: { id: true, isActive: true },
    });

    if (!hub) {
      throw new ApiError(
        errorCodes.hub.notFound,
        `Invalid hub ID: ${hubId}`,
        StatusCodes.NOT_FOUND
      );
    }

    if (!hub.isActive) {
      throw new ApiError(
        errorCodes.hub.inactive,
        `Inactive hub ID: ${hubId}`,
        StatusCodes.BAD_REQUEST
      );
    }

    return true;
  }

  async validateRiderShiftStartedAtUnique(startedAt: Date, excludeRiderShiftId?: bigint) {
    const existingRiderShift = await prisma.riderShift.findFirst({
      where: {
        startedAt,
        id: excludeRiderShiftId ? { not: excludeRiderShiftId } : undefined,
      },
      select: { id: true },
    });

    if (existingRiderShift) {
      throw new ApiError(
        errorCodes.riderShift.startedAtAlreadyExists,
        `Rider shift startedAt already exists: ${startedAt.toISOString()}`,
        StatusCodes.CONFLICT
      );
    }

    return true;
  }

  async validateRiderCanDelete(riderId: bigint) {
    const riderShiftsCount = await prisma.riderShift.count({ where: { riderId } });

    deleteConstraintValidationService.throwIfInUse('Rider', riderId, [
      { name: 'riderShifts', count: riderShiftsCount },
    ]);

    return true;
  }

  async validateRiderShiftCanDelete(riderShiftId: bigint) {
    const [riderShiftOvertimesCount, riderShiftBreaksCount] = await Promise.all([
      prisma.riderShiftOvertime.count({ where: { riderShiftId } }),
      prisma.riderShiftBreak.count({ where: { riderShiftId } }),
    ]);

    deleteConstraintValidationService.throwIfInUse('RiderShift', riderShiftId, [
      { name: 'riderShiftOvertimes', count: riderShiftOvertimesCount },
      { name: 'riderShiftBreaks', count: riderShiftBreaksCount },
    ]);

    return true;
  }
}

export default new RiderService();
