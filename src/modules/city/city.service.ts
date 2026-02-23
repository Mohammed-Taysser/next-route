import prisma from '@/apps/prisma';
import { CityCreateBody, CityQueryFilter, CityUpdateBody } from './city.dto';
import { buildCityFilters } from './city.utils';

interface GetCityListOptions {
  page: number;
  limit: number;
  filters: CityQueryFilter;
}

class CityService {
  async getCityBasicList(filters: CityQueryFilter) {
    const where = buildCityFilters(filters);

    return prisma.city.findMany({
      select: {
        id: true,
        name: true,
      },
      where,
    });
  }

  async getCityList(options: GetCityListOptions) {
    const { page, limit, filters } = options;

    const skip = (page - 1) * limit;

    const where = buildCityFilters(filters);

    return prisma.$transaction([
      prisma.city.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        where,
      }),
      prisma.city.count({ where }),
    ]);
  }

  async getCityById(id: bigint) {
    return prisma.city.findUnique({ where: { id } });
  }

  async createCity(data: CityCreateBody) {
    return prisma.city.create({
      data: {
        name: data.name,
        isActive: data.isActive,
      },
    });
  }

  async updateCity(id: bigint, data: CityUpdateBody) {
    return prisma.city.update({
      where: { id },
      data: {
        name: data.name,
        isActive: data.isActive,
      },
    });
  }

  async deleteCity(id: bigint) {
    return prisma.city.delete({ where: { id } });
  }
}

export default new CityService();
