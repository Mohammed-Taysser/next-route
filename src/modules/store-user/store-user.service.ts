import prisma from '@/apps/prisma';
import { StatusCodes } from 'http-status-codes';
import { ApiError } from '@/shared/http/apiError.error';
import { errorCodes } from '@/shared/http/errorCodes.constant';
import tokenService from '@/shared/services/token.service';
import { connectIfExists } from '@/shared/utils/prisma.utils';
import { StoreUserCreateBody, StoreUserQueryFilter, StoreUserUpdateBody } from './store-user.dto';
import { buildStoreUserFilters } from './store-user.utils';

interface GetStoreUserListOptions {
  page: number;
  limit: number;
  filters: StoreUserQueryFilter;
}

class StoreUserService {
  async getStoreUserBasicList(filters: StoreUserQueryFilter) {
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

    return prisma.$transaction([
      prisma.storeUser.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        where,
        include: {
          user: true,
        },
      }),
      prisma.storeUser.count({ where }),
    ]);
  }

  async getStoreUserById(id: bigint) {
    return prisma.storeUser.findUnique({ where: { id } });
  }

  async getStoreUserByIdOrThrow(id: bigint) {
    const storeUser = await this.getStoreUserById(id);

    if (!storeUser) {
      throw new ApiError(errorCodes.storeUser.notFound, 'Store user not found', StatusCodes.NOT_FOUND);
    }

    return storeUser;
  }

  async createStoreUser(data: StoreUserCreateBody) {
    await this.validateStoreExist(data.storeId);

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
    });
  }

  async updateStoreUser(id: bigint, data: StoreUserUpdateBody) {
    await this.getStoreUserByIdOrThrow(id);

    if (data.storeId) {
      await this.validateStoreExist(data.storeId);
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
    });
  }

  async deleteStoreUser(id: bigint) {
    await this.getStoreUserByIdOrThrow(id);

    return prisma.storeUser.delete({ where: { id } });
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
      throw new ApiError(errorCodes.store.inactive, `Inactive store ID: ${storeId}`, StatusCodes.BAD_REQUEST);
    }

    return true;
  }
}

export default new StoreUserService();
