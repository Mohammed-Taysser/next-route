import { Prisma } from '@/generated';

const cityListProjection = Prisma.validator<Prisma.CitySelect>()({
  id: true,
  name: true,
  isActive: true,
  createdAt: true,
});

const cityDetailProjection = Prisma.validator<Prisma.CitySelect>()({
  id: true,
  name: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
  _count: {
    select: {
      zones: true,
    },
  },
});

export { cityListProjection, cityDetailProjection };
