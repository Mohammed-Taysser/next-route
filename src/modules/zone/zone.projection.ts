import { Prisma } from '@/generated';

const zoneListProjection = Prisma.validator<Prisma.ZoneSelect>()({
  id: true,
  name: true,
  cityId: true,
  isActive: true,
  createdAt: true,
});

const zoneDetailProjection = Prisma.validator<Prisma.ZoneSelect>()({
  id: true,
  name: true,
  cityId: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
  city: {
    select: {
      id: true,
      name: true,
    },
  },
  _count: {
    select: {
      hubs: true,
      stores: true,
      orders: true,
      hubServedZones: true,
      pricingTemplateZone: true,
      pricingListZones: true,
    },
  },
});

export { zoneListProjection, zoneDetailProjection };
