import prisma from '@/apps/prisma';
import type { BasicListItem } from '@/shared/dto/list-options.dto';
import { ApiError } from '@/shared/http/api-error.error';
import { errorCodes } from '@/shared/http/error-codes.constant';
import tokenService from '@/shared/services/token.service';
import userService from '@/shared/services/user.service';
import { connectIfExists } from '@/shared/utils/prisma.utils';
import { StatusCodes } from 'http-status-codes';
import {
  BrandUserCreateBody,
  BrandUserQueryFilter,
  DeleteBrandUserOptions,
  GetBrandUserListOptions,
  UpdateBrandUserOptions,
} from './brand-user.type';
import { brandUserDetailProjection, brandUserListProjection } from './brand-user.projection';
import { buildBrandUserFilters } from './brand-user.utils';

class BrandUserService {
  async getBrandUserBasicList(filters: BrandUserQueryFilter): Promise<BasicListItem[]> {
    const where = buildBrandUserFilters(filters);

    return prisma.brandUser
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
      .then((brandUsers) =>
        brandUsers.map((s) => ({
          id: s.id,
          name: s.user.name,
        }))
      );
  }

  async getBrandUserList(options: GetBrandUserListOptions) {
    const { page, limit, filters } = options;

    const skip = (page - 1) * limit;

    const where = buildBrandUserFilters(filters);

    return prisma
      .$transaction([
        prisma.brandUser.findMany({
          skip,
          take: limit,
          orderBy: { createdAt: 'desc' },
          where,
          select: brandUserListProjection,
        }),
        prisma.brandUser.count({ where }),
      ])
      .then(
        ([brandUsers, total]) =>
          [
            brandUsers.map((brandUser) => ({
              id: brandUser.id,
              userId: brandUser.userId,
              brandId: brandUser.brandId,
              name: brandUser.user.name,
              email: brandUser.user.email,
              phone: brandUser.user.phone,
              isActive: brandUser.user.isActive,
              createdAt: brandUser.createdAt,
            })),
            total,
          ] as const
      );
  }

  async getBrandUserById(id: bigint) {
    return prisma.brandUser.findUnique({ where: { id }, select: brandUserDetailProjection });
  }

  async getBrandUserByIdOrThrow(id: bigint) {
    const brandUser = await this.getBrandUserById(id);

    if (!brandUser) {
      throw new ApiError(
        errorCodes.brandUser.notFound,
        'Brand user not found',
        StatusCodes.NOT_FOUND
      );
    }

    return brandUser;
  }

  async createBrandUser(data: BrandUserCreateBody) {
    await this.validateBrandExist(data.brandId);
    await this.validateStoresExist({ storeIds: data.storeIds, brandId: data.brandId });
    await userService.validateCreateUserEmailUnique(data.email);

    const hashedPassword = await tokenService.hash(data.password);

    return prisma.brandUser.create({
      data: {
        brand: {
          connect: { id: data.brandId },
        },

        stores: {
          connect: data.storeIds.map((id) => ({ id })),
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
      select: brandUserDetailProjection,
    });
  }

  async updateBrandUser(options: UpdateBrandUserOptions) {
    const { id, data } = options;
    const brandUser = await this.getBrandUserByIdOrThrow(id);

    if (data.brandId) {
      await this.validateBrandExist(data.brandId);
    }

    if (data.storeIds) {
      await this.validateStoresExist({
        storeIds: data.storeIds,
        brandId: data.brandId ?? brandUser.brandId,
      });
    } else if (data.brandId) {
      await this.validateStoresExist({
        storeIds: brandUser.stores.map((store) => store.id),
        brandId: data.brandId,
      });
    }

    if (data.email) {
      await userService.validateUpdateUserEmailUnique({
        email: data.email,
        userId: brandUser.userId,
      });
    }

    return prisma.brandUser.update({
      where: { id },
      data: {
        brand: connectIfExists(data.brandId),

        stores: {
          set: data.storeIds?.map((id) => ({ id })),
        },

        user: {
          update: {
            email: data.email,
            name: data.name,
            phone: data.phone,
          },
        },
      },
      select: brandUserDetailProjection,
    });
  }

  async deleteBrandUser(options: DeleteBrandUserOptions) {
    const { id } = options;
    await this.getBrandUserByIdOrThrow(id);

    return prisma.brandUser.delete({ where: { id }, select: brandUserDetailProjection });
  }

  async validateBrandExist(brandId: bigint) {
    const brand = await prisma.brand.findUnique({
      where: { id: brandId },
      select: { id: true, isActive: true },
    });

    if (!brand) {
      throw new ApiError(
        errorCodes.brand.notFound,
        `Invalid brand ID: ${brandId}`,
        StatusCodes.NOT_FOUND
      );
    }

    if (!brand.isActive) {
      throw new ApiError(
        errorCodes.brand.inactive,
        `Inactive brand ID: ${brandId}`,
        StatusCodes.BAD_REQUEST
      );
    }

    return true;
  }

  async validateStoresExist(options: { storeIds: bigint[]; brandId?: bigint }) {
    const { storeIds, brandId } = options;

    const existingStores = await prisma.store.findMany({
      where: { id: { in: storeIds } },
      select: { id: true, isActive: true, brandId: true },
    });

    const existingIds = new Set(existingStores.map((store) => store.id));
    const invalidStoreIds = storeIds.filter((storeId) => !existingIds.has(storeId));
    const inactiveStoreIds = existingStores
      .filter((store) => !store.isActive)
      .map((store) => store.id);

    if (invalidStoreIds.length > 0) {
      throw new ApiError(
        errorCodes.store.notFound,
        `Invalid store IDs: ${invalidStoreIds.join(' | ')}`,
        StatusCodes.NOT_FOUND
      );
    }

    if (inactiveStoreIds.length > 0) {
      throw new ApiError(
        errorCodes.store.inactive,
        `Inactive store IDs: ${inactiveStoreIds.join(' | ')}`,
        StatusCodes.BAD_REQUEST
      );
    }

    if (brandId !== undefined) {
      const brandMismatchStoreIds = existingStores
        .filter((store) => store.brandId !== brandId)
        .map((store) => store.id);

      if (brandMismatchStoreIds.length > 0) {
        throw new ApiError(
          errorCodes.brandUser.storeBrandMismatch,
          `Store IDs not linked to brand ID ${brandId}: ${brandMismatchStoreIds.join(' | ')}`,
          StatusCodes.BAD_REQUEST
        );
      }
    }

    return true;
  }
}

export default new BrandUserService();
