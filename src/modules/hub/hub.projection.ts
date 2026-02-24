import { Prisma } from '@/generated';

const hubListProjection = Prisma.validator<Prisma.HubSelect>()({
  id: true,
  name: true,
  zoneId: true,
  address: true,
  radius: true,
  isActive: true,
  createdAt: true,
});

const hubDetailProjection = Prisma.validator<Prisma.HubSelect>()({
  id: true,
  name: true,
  zoneId: true,
  address: true,
  radius: true,
  latitude: true,
  longitude: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
  zone: {
    select: {
      id: true,
      name: true,
      cityId: true,
      isActive: true,
    },
  },
  servedZones: {
    select: {
      zoneId: true,
      zone: {
        select: {
          id: true,
          name: true,
          isActive: true,
        },
      },
    },
  },
  hubManager: {
    select: {
      id: true,
      userId: true,
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          isActive: true,
        },
      },
    },
  },
  _count: {
    select: {
      stores: true,
      pricingTemplates: true,
      riders: true,
      servedZones: true,
    },
  },
});

export { hubListProjection, hubDetailProjection };
