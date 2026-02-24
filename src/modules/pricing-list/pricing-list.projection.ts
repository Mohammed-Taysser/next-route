import { Prisma } from '@/generated';

const pricingListListProjection = Prisma.validator<Prisma.PricingListSelect>()({
  id: true,
  name: true,
  storeId: true,
  pricingTemplateId: true,
  isActive: true,
  createdAt: true,
});

const pricingListDetailProjection = Prisma.validator<Prisma.PricingListSelect>()({
  id: true,
  name: true,
  storeId: true,
  pricingTemplateId: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
  store: {
    select: {
      id: true,
      name: true,
      isActive: true,
    },
  },
  pricingTemplate: {
    select: {
      id: true,
      name: true,
      isActive: true,
    },
  },
  zones: {
    select: {
      zoneId: true,
      price: true,
      createdAt: true,
      zone: {
        select: {
          id: true,
          name: true,
          isActive: true,
        },
      },
    },
  },
  _count: {
    select: {
      zones: true,
    },
  },
});

export { pricingListListProjection, pricingListDetailProjection };
