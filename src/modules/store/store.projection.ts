import { Prisma } from '@/generated';

const storeListProjection = Prisma.validator<Prisma.StoreSelect>()({
  id: true,
  name: true,
  phone: true,
  maxOrders: true,
  brandId: true,
  hubId: true,
  zoneId: true,
  isActive: true,
  createdAt: true,
});

const storeDetailProjection = Prisma.validator<Prisma.StoreSelect>()({
  id: true,
  name: true,
  phone: true,
  maxOrders: true,
  isActive: true,
  latitude: true,
  longitude: true,
  address: true,
  brandId: true,
  hubId: true,
  zoneId: true,
  createdAt: true,
  updatedAt: true,
  brand: {
    select: {
      id: true,
      name: true,
      isActive: true,
    },
  },
  hub: {
    select: {
      id: true,
      name: true,
      isActive: true,
    },
  },
  zone: {
    select: {
      id: true,
      name: true,
      isActive: true,
    },
  },
  _count: {
    select: {
      invoices: true,
      orders: true,
      pricingLists: true,
      storeUsers: true,
      brandUsers: true,
    },
  },
});

export { storeListProjection, storeDetailProjection };
