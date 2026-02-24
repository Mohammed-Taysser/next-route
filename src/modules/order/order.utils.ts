import { Prisma } from '@/generated';
import { toDateTimeFilter } from '@/shared/utils/prisma.utils';
import { OrderQueryFilter } from './order.type';

const buildOrderFilters = (filters: OrderQueryFilter): Prisma.OrderWhereInput => {
  const where: Prisma.OrderWhereInput = {
    orderNumber: {
      contains: filters.orderNumber,
      mode: 'insensitive',
    },

    status: {
      in: filters.status,
    },

    storeId: filters.storeId,
    customerId: filters.customerId,
    zoneId: filters.zoneId,
    invoiceId: filters.invoiceId,
    tripId: filters.tripId,
    dispatchRequestId: filters.dispatchRequestId,
    createdAt: toDateTimeFilter(filters.createdAt),
  };

  return where;
};

export { buildOrderFilters };
