import prisma from '@/apps/prisma';
import { StatusCodes } from 'http-status-codes';
import tokenService from '@/shared/services/token.service';
import {
  HubManagerCreateBody,
  HubManagerQueryFilter,
  HubManagerUpdateBody,
} from './hub-manager.dto';
import { buildHubManagerFilters } from './hub-manager.utils';
import { ApiError } from '@/shared/http/apiError.error';
import { errorCodes } from '@/shared/http/errorCodes.constant';

interface GetHubManagerListOptions {
  page: number;
  limit: number;
  filters: HubManagerQueryFilter;
}

class HubManagerService {
  async getHubManagerBasicList(filters: HubManagerQueryFilter) {
    const where = buildHubManagerFilters(filters);

    return prisma.hubManager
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
      .then((hubManagers) =>
        hubManagers.map((h) => ({
          id: h.id,
          name: h.user.name,
        }))
      );
  }

  async getHubManagerList(options: GetHubManagerListOptions) {
    const { page, limit, filters } = options;

    const skip = (page - 1) * limit;

    const where = buildHubManagerFilters(filters);

    return prisma.$transaction([
      prisma.hubManager.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        where,
        include: {
          user: true,
        },
      }),
      prisma.hubManager.count({ where }),
    ]);
  }

  async getHubManagerById(id: bigint) {
    return prisma.hubManager.findUnique({ where: { id } });
  }

  async getHubManagerByIdOrThrow(id: bigint) {
    const hubManager = await this.getHubManagerById(id);

    if (!hubManager) {
      throw new ApiError(
        errorCodes.hubManager.notFound,
        'HubManager not found',
        StatusCodes.NOT_FOUND
      );
    }

    return hubManager;
  }

  async createHubManager(data: HubManagerCreateBody) {
    await this.validateHubsExist(data.hubIds);

    const hashedPassword = await tokenService.hash(data.password);

    return prisma.hubManager.create({
      data: {
        user: {
          create: {
            email: data.email,
            name: data.name,
            password: hashedPassword,
            role: data.role,
            phone: data.phone,
          },
        },
        hubs: { connect: data.hubIds.map((id) => ({ id })) },
      },
    });
  }

  async updateHubManager(id: bigint, data: HubManagerUpdateBody) {
    await this.getHubManagerByIdOrThrow(id);
    await this.validateHubsExist(data.hubIds);

    return prisma.hubManager.update({
      where: { id },
      data: {
        user: {
          update: {
            email: data.email,
            name: data.name,
            phone: data.phone,
          },
        },
        hubs: { set: data.hubIds.map((id) => ({ id })) },
      },
    });
  }

  async deleteHubManager(id: bigint) {
    await this.getHubManagerByIdOrThrow(id);

    return prisma.hubManager.delete({ where: { id } });
  }

  async validateHubsExist(hubIds: bigint[]) {
    const existingHubs = await prisma.hub.findMany({
      where: { id: { in: hubIds } },
      select: { id: true, isActive: true },
    });

    const existingIds = new Set(existingHubs.map((h) => h.id));

    const invalidIds = hubIds.filter((id) => !existingIds.has(id));
    const inactiveIds = existingHubs.filter((hub) => !hub.isActive).map((hub) => hub.id);

    if (invalidIds.length > 0) {
      throw new ApiError(
        errorCodes.hub.notFound,
        `Invalid hub IDs: ${invalidIds.join(' | ')}`,
        StatusCodes.NOT_FOUND
      );
    }

    if (inactiveIds.length > 0) {
      throw new ApiError(
        errorCodes.hub.inactive,
        `Inactive hub IDs: ${inactiveIds.join(' | ')}`,
        StatusCodes.BAD_REQUEST
      );
    }

    return true;
  }
}

export default new HubManagerService();
