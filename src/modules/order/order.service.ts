import prisma from '@/apps/prisma';
import type { BasicListItem } from '@/shared/dto/list-options.dto';
import { ApiError } from '@/shared/http/api-error.error';
import { errorCodes } from '@/shared/http/error-codes.constant';
import { StatusCodes } from 'http-status-codes';
import {
  DeleteOrderOptions,
  GetOrderListOptions,
  OrderCreateBody,
  OrderQueryFilter,
  UpdateOrderOptions,
} from './order.type';
import { orderDetailProjection, orderListProjection } from './order.projection';
import { buildOrderFilters } from './order.utils';

class OrderService {
  async getOrderBasicList(filters: OrderQueryFilter): Promise<BasicListItem[]> {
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
        select: orderListProjection,
      }),
      prisma.order.count({ where }),
    ]);
  }

  async getOrderById(id: bigint) {
    return prisma.order.findUnique({ where: { id }, select: orderDetailProjection });
  }

  async getOrderByIdOrThrow(id: bigint) {
    const order = await this.getOrderById(id);

    if (!order) {
      throw new ApiError(errorCodes.order.notFound, 'Order not found', StatusCodes.NOT_FOUND);
    }

    return order;
  }

  async createOrder(data: OrderCreateBody) {
    await this.validateStoreActive(data.storeId);
    await this.validateCustomerActive(data.customerId);
    await this.validateZoneActive(data.zoneId);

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
      select: orderDetailProjection,
    });
  }

  async updateOrder(options: UpdateOrderOptions) {
    const { id, data } = options;
    await this.getOrderByIdOrThrow(id);

    if (data.storeId) {
      await this.validateStoreActive(data.storeId);
    }

    if (data.customerId) {
      await this.validateCustomerActive(data.customerId);
    }

    if (data.zoneId) {
      await this.validateZoneActive(data.zoneId);
    }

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
      select: orderDetailProjection,
    });
  }

  async deleteOrder(options: DeleteOrderOptions) {
    const { id } = options;
    await this.getOrderByIdOrThrow(id);

    return prisma.order.delete({ where: { id }, select: orderDetailProjection });
  }

  async validateStoreActive(storeId: bigint) {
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
      throw new ApiError(
        errorCodes.store.inactive,
        `Inactive store ID: ${storeId}`,
        StatusCodes.BAD_REQUEST
      );
    }

    return true;
  }

  async validateCustomerActive(customerId: bigint) {
    const customer = await prisma.customer.findUnique({
      where: { id: customerId },
      select: { id: true, isActive: true },
    });

    if (!customer) {
      throw new ApiError(
        errorCodes.customer.notFound,
        `Invalid customer ID: ${customerId}`,
        StatusCodes.NOT_FOUND
      );
    }

    if (!customer.isActive) {
      throw new ApiError(
        errorCodes.customer.inactive,
        `Inactive customer ID: ${customerId}`,
        StatusCodes.BAD_REQUEST
      );
    }

    return true;
  }

  async validateZoneActive(zoneId: bigint) {
    const zone = await prisma.zone.findUnique({
      where: { id: zoneId },
      select: { id: true, isActive: true },
    });

    if (!zone) {
      throw new ApiError(
        errorCodes.zone.notFound,
        `Invalid zone ID: ${zoneId}`,
        StatusCodes.NOT_FOUND
      );
    }

    if (!zone.isActive) {
      throw new ApiError(
        errorCodes.zone.inactive,
        `Inactive zone ID: ${zoneId}`,
        StatusCodes.BAD_REQUEST
      );
    }

    return true;
  }
}

export default new OrderService();
