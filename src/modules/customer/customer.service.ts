import prisma from '@/apps/prisma';
import { CustomerCreateBody, CustomerQueryFilter, CustomerUpdateBody } from './customer.dto';
import { buildCustomerFilters } from './customer.utils';

interface GetCustomerListOptions {
  page: number;
  limit: number;
  filters: CustomerQueryFilter;
}

class CustomerService {
  async getCustomerBasicList(filters: CustomerQueryFilter) {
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

  async updateCustomer(id: bigint, data: CustomerUpdateBody) {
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

  async deleteCustomer(id: bigint) {
    return prisma.customer.delete({ where: { id } });
  }
}

export default new CustomerService();
