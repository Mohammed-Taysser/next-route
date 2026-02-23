import prisma from '@/apps/prisma';
import { StatusCodes } from 'http-status-codes';
import { ApiError } from '@/shared/http/apiError.error';
import { errorCodes } from '@/shared/http/errorCodes.constant';
import { OrderCreateBody, OrderQueryFilter, OrderUpdateBody } from './order.dto';
import { buildOrderFilters } from './order.utils';

interface GetOrderListOptions {
  page: number;
  limit: number;
  filters: OrderQueryFilter;
}

class OrderService {
  async getOrderBasicList(filters: OrderQueryFilter) {
    const where = buildOrderFilters(filters);

    return prisma.order
      .findMany({
        select: {
          id: true,
          orderNumber: true,
        },
        where,
      })
      .then((orders) => orders.map((o) => ({ id: o.id, name: o.orderNumber })));
  }

  async getOrderList(options: GetOrderListOptions) {
    const { page, limit, filters } = options;

    const skip = (page - 1) * limit;

    const where = buildOrderFilters(filters);

    return prisma.$transaction([
      prisma.order.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        where,
      }),
      prisma.order.count({ where }),
    ]);
  }

  async getOrderById(id: bigint) {
    return prisma.order.findUnique({ where: { id } });
  }

  async getOrderByIdOrThrow(id: bigint) {
    const order = await this.getOrderById(id);

    if (!order) {
      throw new ApiError(errorCodes.order.notFound, 'Order not found', StatusCodes.NOT_FOUND);
    }

    return order;
  }

  async createOrder(data: OrderCreateBody) {
    return prisma.order.create({
      data: {
        orderNumber: data.orderNumber,
        storeId: data.storeId,
        customerId: data.customerId,
        zoneId: data.zoneId,
        address: data.address,
        deliveryFees: data.deliveryFees,
        orderAmount: data.orderAmount,
      },
    });
  }

  async updateOrder(id: bigint, data: OrderUpdateBody) {
    await this.getOrderByIdOrThrow(id);

    return prisma.order.update({
      where: { id },
      data: {
        orderNumber: data.orderNumber,
        storeId: data.storeId,
        customerId: data.customerId,
        zoneId: data.zoneId,
        address: data.address,
        deliveryFees: data.deliveryFees,
        orderAmount: data.orderAmount,
      },
    });
  }

  async deleteOrder(id: bigint) {
    await this.getOrderByIdOrThrow(id);

    return prisma.order.delete({ where: { id } });
  }
}

export default new OrderService();
