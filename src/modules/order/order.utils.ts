import { Prisma } from '@/generated';
import { OrderQueryFilter } from './order.dto';

const buildOrderFilters = (filters: OrderQueryFilter): Prisma.OrderWhereInput => {
  const where: Prisma.OrderWhereInput = {
    orderNumber: {
      contains: filters.orderNumber,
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
  };

  return where;
};

export { buildOrderFilters };
