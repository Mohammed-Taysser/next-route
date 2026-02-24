import { Prisma } from '@/generated';

const pricingTemplateListProjection = Prisma.validator<Prisma.PricingTemplateSelect>()({
  id: true,
  name: true,
  hubId: true,
  isActive: true,
  createdAt: true,
});

const pricingTemplateDetailProjection = Prisma.validator<Prisma.PricingTemplateSelect>()({
  id: true,
  name: true,
  hubId: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
  hub: {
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
      pricingLists: true,
    },
  },
});

export { pricingTemplateListProjection, pricingTemplateDetailProjection };
