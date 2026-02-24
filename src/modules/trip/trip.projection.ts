import { Prisma } from '@/generated';

const tripListProjection = Prisma.validator<Prisma.TripSelect>()({
  id: true,
  status: true,
  startedAt: true,
  endedAt: true,
  duration: true,
  createdAt: true,
});

const tripDetailProjection = Prisma.validator<Prisma.TripSelect>()({
  id: true,
  status: true,
  startedAt: true,
  endedAt: true,
  duration: true,
  createdAt: true,
  updatedAt: true,
  _count: {
    select: {
      orders: true,
      riders: true,
      tripLocations: true,
    },
  },
});

export { tripListProjection, tripDetailProjection };
