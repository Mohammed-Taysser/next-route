import { Prisma } from '@/generated';

const orderListProjection = Prisma.validator<Prisma.OrderSelect>()({
  id: true,
  orderNumber: true,
  status: true,
  storeId: true,
  customerId: true,
  zoneId: true,
  createdAt: true,
});

const orderDetailProjection = Prisma.validator<Prisma.OrderSelect>()({
  id: true,
  orderNumber: true,
  orderAmount: true,
  deliveryFees: true,
  status: true,
  address: true,
  storeId: true,
  customerId: true,
  zoneId: true,
  invoiceId: true,
  tripId: true,
  dispatchRequestId: true,
  createdAt: true,
  updatedAt: true,
  store: {
    select: {
      id: true,
      name: true,
    },
  },
  customer: {
    select: {
      id: true,
      name: true,
      phone: true,
    },
  },
  zone: {
    select: {
      id: true,
      name: true,
    },
  },
  invoice: {
    select: {
      id: true,
      invoiceNumber: true,
    },
  },
  trip: {
    select: {
      id: true,
      status: true,
    },
  },
  dispatchRequest: {
    select: {
      id: true,
      status: true,
    },
  },
});

export { orderListProjection, orderDetailProjection };
