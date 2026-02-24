import prisma from '@/apps/prisma';
import type { BasicListItem } from '@/shared/dto/list-options.dto';
import { ApiError } from '@/shared/http/api-error.error';
import { errorCodes } from '@/shared/http/error-codes.constant';
import deleteConstraintValidationService from '@/shared/services/delete-constraint-validation.service';
import { StatusCodes } from 'http-status-codes';
import {
  CustomerCreateBody,
  CustomerQueryFilter,
  DeleteCustomerOptions,
  GetCustomerListOptions,
  UpdateCustomerOptions,
} from './customer.type';
import { customerDetailProjection, customerListProjection } from './customer.projection';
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
        select: customerListProjection,
      }),
      prisma.customer.count({ where }),
    ]);
  }

  async getCustomerById(id: bigint) {
    return prisma.customer.findUnique({ where: { id }, select: customerDetailProjection });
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
      select: customerDetailProjection,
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
        phone: data.phone,
        latitude: data.latitude,
        longitude: data.longitude,
        address: data.address,
      },
      select: customerDetailProjection,
    });
  }

  async deleteCustomer(options: DeleteCustomerOptions) {
    const { id } = options;
    await this.getCustomerByIdOrThrow(id);
    await this.validateCustomerCanDelete(id);

    return prisma.customer.delete({ where: { id }, select: customerDetailProjection });
  }

  async validateCustomerCanDelete(customerId: bigint) {
    const ordersCount = await prisma.order.count({ where: { customerId } });

    deleteConstraintValidationService.throwIfInUse('Customer', customerId, [
      { name: 'orders', count: ordersCount },
    ]);

    return true;
  }
}

export default new CustomerService();
