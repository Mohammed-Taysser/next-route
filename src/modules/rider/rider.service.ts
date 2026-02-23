import prisma from '@/apps/prisma';
import { StatusCodes } from 'http-status-codes';
import { ApiError } from '@/shared/http/apiError.error';
import { errorCodes } from '@/shared/http/errorCodes.constant';
import { RiderCreateBody, RiderQueryFilter, RiderUpdateBody } from './rider.dto';
import { buildRiderFilters } from './rider.utils';
import tokenService from '@/shared/services/token.service';
import { connectIfExists } from '@/shared/utils/prisma.utils';

interface GetRiderListOptions {
  page: number;
  limit: number;
  filters: RiderQueryFilter;
}

class RiderService {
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
