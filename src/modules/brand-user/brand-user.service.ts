import prisma from '@/apps/prisma';
import tokenService from '@/shared/services/token.service';
import { connectIfExists } from '@/shared/utils/prisma.utils';
import { BrandUserCreateBody, BrandUserQueryFilter, BrandUserUpdateBody } from './brand-user.dto';
import { buildBrandUserFilters } from './brand-user.utils';

interface GetBrandUserListOptions {
  page: number;
  limit: number;
  filters: BrandUserQueryFilter;
}

class BrandUserService {
  async getBrandUserBasicList(filters: BrandUserQueryFilter) {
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

    return prisma.$transaction([
      prisma.brandUser.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        where,
        include: {
          user: true,
        },
      }),
      prisma.brandUser.count({ where }),
    ]);
  }

  async getBrandUserById(id: bigint) {
    return prisma.brandUser.findUnique({ where: { id } });
  }

  async createBrandUser(data: BrandUserCreateBody) {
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
    });
  }

  async updateBrandUser(id: bigint, data: BrandUserUpdateBody) {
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
    });
  }

  async deleteBrandUser(id: bigint) {
    return prisma.brandUser.delete({ where: { id } });
  }
}

export default new BrandUserService();
