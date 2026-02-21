import prisma from '@/apps/prisma';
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

  async createRider(data: RiderCreateBody) {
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
    return prisma.rider.delete({ where: { id } });
  }
}

export default new RiderService();
