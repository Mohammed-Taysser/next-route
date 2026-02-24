import prisma from '@/apps/prisma';
import type { BasicListItem } from '@/shared/dto/list-options.dto';
import { ApiError } from '@/shared/http/api-error.error';
import { errorCodes } from '@/shared/http/error-codes.constant';
import tokenService from '@/shared/services/token.service';
import userService from '@/shared/services/user.service';
import { connectIfExists } from '@/shared/utils/prisma.utils';
import { StatusCodes } from 'http-status-codes';
import {
  DeleteStoreUserOptions,
  GetStoreUserListOptions,
  StoreUserCreateBody,
  StoreUserQueryFilter,
  UpdateStoreUserOptions,
} from './store-user.type';
import { storeUserDetailProjection, storeUserListProjection } from './store-user.projection';
import { buildStoreUserFilters } from './store-user.utils';

class StoreUserService {
  async getStoreUserBasicList(filters: StoreUserQueryFilter): Promise<BasicListItem[]> {
    const where = buildStoreUserFilters(filters);

    return prisma.storeUser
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
      .then((storeUsers) =>
        storeUsers.map((s) => ({
          id: s.id,
          name: s.user.name,
        }))
      );
  }

  async getStoreUserList(options: GetStoreUserListOptions) {
    const { page, limit, filters } = options;

    const skip = (page - 1) * limit;

    const where = buildStoreUserFilters(filters);

    return prisma
      .$transaction([
        prisma.storeUser.findMany({
          skip,
          take: limit,
          orderBy: { createdAt: 'desc' },
          where,
          select: storeUserListProjection,
        }),
        prisma.storeUser.count({ where }),
      ])
      .then(
        ([storeUsers, total]) =>
          [
            storeUsers.map((storeUser) => ({
              id: storeUser.id,
              userId: storeUser.userId,
              storeId: storeUser.storeId,
              name: storeUser.user.name,
              email: storeUser.user.email,
              phone: storeUser.user.phone,
              isActive: storeUser.user.isActive,
              createdAt: storeUser.createdAt,
            })),
            total,
          ] as const
      );
  }

  async getStoreUserById(id: bigint) {
    return prisma.storeUser.findUnique({ where: { id }, select: storeUserDetailProjection });
  }

  async getStoreUserByIdOrThrow(id: bigint) {
    const storeUser = await this.getStoreUserById(id);

    if (!storeUser) {
      throw new ApiError(
        errorCodes.storeUser.notFound,
        'Store user not found',
        StatusCodes.NOT_FOUND
      );
    }

    return storeUser;
  }

  async createStoreUser(data: StoreUserCreateBody) {
    await this.validateStoreExist(data.storeId);
    await userService.validateCreateUserEmailUnique(data.email);

    const hashedPassword = await tokenService.hash(data.password);

    return prisma.storeUser.create({
      data: {
        store: {
          connect: { id: data.storeId },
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
      select: storeUserDetailProjection,
    });
  }

  async updateStoreUser(options: UpdateStoreUserOptions) {
    const { id, data } = options;
    const storeUser = await this.getStoreUserByIdOrThrow(id);

    if (data.storeId) {
      await this.validateStoreExist(data.storeId);
    }

    if (data.email) {
      await userService.validateUpdateUserEmailUnique({
        email: data.email,
        userId: storeUser.userId,
      });
    }

    return prisma.storeUser.update({
      where: { id },
      data: {
        store: connectIfExists(data.storeId),

        user: {
          update: {
            email: data.email,
            name: data.name,
            phone: data.phone,
          },
        },
      },
      select: storeUserDetailProjection,
    });
  }

  async deleteStoreUser(options: DeleteStoreUserOptions) {
    const { id } = options;
    await this.getStoreUserByIdOrThrow(id);

    return prisma.storeUser.delete({ where: { id }, select: storeUserDetailProjection });
  }

  async validateStoreExist(storeId: bigint) {
    const store = await prisma.store.findUnique({
      where: { id: storeId },
      select: { id: true, isActive: true },
    });

    if (!store) {
      throw new ApiError(
        errorCodes.store.notFound,
        `Invalid store ID: ${storeId}`,
        StatusCodes.NOT_FOUND
      );
    }

    if (!store.isActive) {
      throw new ApiError(
        errorCodes.store.inactive,
        `Inactive store ID: ${storeId}`,
        StatusCodes.BAD_REQUEST
      );
    }

    return true;
  }
}

export default new StoreUserService();
