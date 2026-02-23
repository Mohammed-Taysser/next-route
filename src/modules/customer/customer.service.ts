import prisma from '@/apps/prisma';
import type { BasicListItem } from '@/shared/dto/list-options.dto';
import { ApiError } from '@/shared/http/apiError.error';
import { errorCodes } from '@/shared/http/errorCodes.constant';
import { StatusCodes } from 'http-status-codes';
import {
  CustomerCreateBody,
  CustomerQueryFilter,
  DeleteCustomerOptions,
  GetCustomerListOptions,
  UpdateCustomerOptions,
} from './customer.type';
import { buildCustomerFilters } from './customer.utils';

class CustomerService {
  async getCustomerBasicList(filters: CustomerQueryFilter): Promise<BasicListItem[]> {
    const where = buildCustomerFilters(filters);

    return prisma.customer.findMany({
      select: {
        id: true,
        name: true,
      },
      where,
    });
  }

  async getCustomerList(options: GetCustomerListOptions) {
    const { page, limit, filters } = options;

    const skip = (page - 1) * limit;

    const where = buildCustomerFilters(filters);

    return prisma.$transaction([
      prisma.customer.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        where,
      }),
      prisma.customer.count({ where }),
    ]);
  }

  async getCustomerById(id: bigint) {
    return prisma.customer.findUnique({ where: { id } });
  }

  async getCustomerByIdOrThrow(id: bigint) {
    const customer = await this.getCustomerById(id);

    if (!customer) {
      throw new ApiError(errorCodes.customer.notFound, 'Customer not found', StatusCodes.NOT_FOUND);
    }

    return customer;
  }

  async createCustomer(data: CustomerCreateBody) {
    return prisma.customer.create({
      data: {
        name: data.name,
        isActive: data.isActive,
        phone: data.phone,
        latitude: data.latitude,
        longitude: data.longitude,
        address: data.address,
      },
    });
  }

  async updateCustomer(options: UpdateCustomerOptions) {
    const { id, data } = options;
    await this.getCustomerByIdOrThrow(id);

    return prisma.customer.update({
      where: { id },
      data: {
        name: data.name,
        isActive: data.isActive,
        latitude: data.latitude,
        longitude: data.longitude,
        address: data.address,
      },
    });
  }

  async deleteCustomer(options: DeleteCustomerOptions) {
    const { id } = options;
    await this.getCustomerByIdOrThrow(id);

    return prisma.customer.delete({ where: { id } });
  }
}

export default new CustomerService();
