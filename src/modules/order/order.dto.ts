import { OrderStatus } from '@/generated';
import { basePaginationSchema, dateRangeSchema, resourceIdSchema } from '@/shared/dto/filter.dto';
import { zodParseEnumList } from '@/shared/utils/zod.utils';
import { z } from 'zod';

const getOrdersListSchema = {
  query: basePaginationSchema.extend({
    orderNumber: z.string().trim().min(3).max(100).optional(),
    status: zodParseEnumList(Object.values(OrderStatus)).optional(),
    storeId: resourceIdSchema.optional(),
    customerId: resourceIdSchema.optional(),
    zoneId: resourceIdSchema.optional(),
    invoiceId: resourceIdSchema.optional(),
    tripId: resourceIdSchema.optional(),
    dispatchRequestId: resourceIdSchema.optional(),
    createdAt: dateRangeSchema.optional(),
  }),
};

const createOrderSchema = {
  body: z.object({
    orderNumber: z.string().trim().min(3).max(100),
    storeId: resourceIdSchema,
    customerId: resourceIdSchema,
    zoneId: resourceIdSchema,
    address: z.string().trim().min(3).max(100),
    deliveryFees: z.number().int(),
    orderAmount: z.number().int(),
  }),
};

const getOrderByIdSchema = {
  params: z.object({
    orderId: resourceIdSchema,
  }),
};

const updateOrderSchema = {
  params: getOrderByIdSchema.params,
  body: z.object({
    orderNumber: z.string().trim().min(3).max(100).optional(),
    storeId: resourceIdSchema.optional(),
    customerId: resourceIdSchema.optional(),
    zoneId: resourceIdSchema.optional(),
    address: z.string().trim().min(3).max(100).optional(),
    deliveryFees: z.number().int().optional(),
    orderAmount: z.number().int().optional(),
  }),
};

const orderDTO = {
  createOrder: createOrderSchema,
  getOrdersList: getOrdersListSchema,
  updateOrder: updateOrderSchema,
  getOrderById: getOrderByIdSchema,
};

export default orderDTO;
