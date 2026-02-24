import prisma from '@/apps/prisma';
import type { BasicListItem } from '@/shared/dto/list-options.dto';
import { ApiError } from '@/shared/http/api-error.error';
import { errorCodes } from '@/shared/http/error-codes.constant';
import deleteConstraintValidationService from '@/shared/services/delete-constraint-validation.service';
import { StatusCodes } from 'http-status-codes';
import {
  CityCreateBody,
  CityQueryFilter,
  DeleteCityOptions,
  GetCityListOptions,
  UpdateCityOptions,
} from './city.type';
import { cityDetailProjection, cityListProjection } from './city.projection';
import { buildCityFilters } from './city.utils';

class CityService {
  async getCityBasicList(filters: CityQueryFilter): Promise<BasicListItem[]> {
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
        select: cityListProjection,
      }),
      prisma.city.count({ where }),
    ]);
  }

  async getCityById(id: bigint) {
    return prisma.city.findUnique({ where: { id }, select: cityDetailProjection });
  }

  async getCityByIdOrThrow(id: bigint) {
    const city = await this.getCityById(id);

    if (!city) {
      throw new ApiError(errorCodes.city.notFound, 'City not found', StatusCodes.NOT_FOUND);
    }

    return city;
  }

  async createCity(data: CityCreateBody) {
    return prisma.city.create({
      data: {
        name: data.name,
        isActive: data.isActive,
      },
      select: cityDetailProjection,
    });
  }

  async updateCity(options: UpdateCityOptions) {
    const { id, data } = options;
    await this.getCityByIdOrThrow(id);

    return prisma.city.update({
      where: { id },
      data: {
        name: data.name,
        isActive: data.isActive,
      },
      select: cityDetailProjection,
    });
  }

  async deleteCity(options: DeleteCityOptions) {
    const { id } = options;
    await this.getCityByIdOrThrow(id);
    await this.validateCityCanDelete(id);

    return prisma.city.delete({ where: { id }, select: cityDetailProjection });
  }

  async validateCityCanDelete(cityId: bigint) {
    const zonesCount = await prisma.zone.count({ where: { cityId } });

    deleteConstraintValidationService.throwIfInUse('City', cityId, [
      { name: 'zones', count: zonesCount },
    ]);

    return true;
  }
}

export default new CityService();
