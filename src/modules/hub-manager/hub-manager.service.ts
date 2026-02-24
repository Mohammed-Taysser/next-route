import prisma from '@/apps/prisma';
import type { BasicListItem } from '@/shared/dto/list-options.dto';
import { ApiError } from '@/shared/http/api-error.error';
import { errorCodes } from '@/shared/http/error-codes.constant';
import tokenService from '@/shared/services/token.service';
import userService from '@/shared/services/user.service';
import { StatusCodes } from 'http-status-codes';
import {
  DeleteHubManagerOptions,
  GetHubManagerListOptions,
  HubManagerCreateBody,
  HubManagerQueryFilter,
  UpdateHubManagerOptions,
} from './hub-manager.type';
import { hubManagerDetailProjection, hubManagerListProjection } from './hub-manager.projection';
import { buildHubManagerFilters } from './hub-manager.utils';

class HubManagerService {
  async getHubManagerBasicList(filters: HubManagerQueryFilter): Promise<BasicListItem[]> {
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

    return prisma
      .$transaction([
        prisma.hubManager.findMany({
          skip,
          take: limit,
          orderBy: { createdAt: 'desc' },
          where,
          select: hubManagerListProjection,
        }),
        prisma.hubManager.count({ where }),
      ])
      .then(
        ([hubManagers, total]) =>
          [
            hubManagers.map((hubManager) => ({
              id: hubManager.id,
              userId: hubManager.userId,
              name: hubManager.user.name,
              email: hubManager.user.email,
              phone: hubManager.user.phone,
              isActive: hubManager.user.isActive,
              createdAt: hubManager.createdAt,
            })),
            total,
          ] as const
      );
  }

  async getHubManagerById(id: bigint) {
    return prisma.hubManager.findUnique({ where: { id }, select: hubManagerDetailProjection });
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
    await userService.validateCreateUserEmailUnique(data.email);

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
      select: hubManagerDetailProjection,
    });
  }

  async updateHubManager(options: UpdateHubManagerOptions) {
    const { id, data } = options;
    const hubManager = await this.getHubManagerByIdOrThrow(id);
    await this.validateHubsExist(data.hubIds);

    if (data.email) {
      await userService.validateUpdateUserEmailUnique({
        email: data.email,
        userId: hubManager.userId,
      });
    }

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
      select: hubManagerDetailProjection,
    });
  }

  async deleteHubManager(options: DeleteHubManagerOptions) {
    const { id } = options;
    await this.getHubManagerByIdOrThrow(id);

    return prisma.hubManager.delete({ where: { id }, select: hubManagerDetailProjection });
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
