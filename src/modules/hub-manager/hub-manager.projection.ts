import { Prisma } from '@/generated';

const hubManagerListProjection = Prisma.validator<Prisma.HubManagerSelect>()({
  id: true,
  userId: true,
  createdAt: true,
  user: {
    select: {
      name: true,
      email: true,
      phone: true,
      isActive: true,
    },
  },
});

const hubManagerDetailProjection = Prisma.validator<Prisma.HubManagerSelect>()({
  id: true,
  userId: true,
  createdAt: true,
  updatedAt: true,
  hubs: {
    select: {
      id: true,
      name: true,
      isActive: true,
    },
  },
  user: {
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      role: true,
      avatar: true,
      isActive: true,
      createdAt: true,
      updatedAt: true,
    },
  },
});

export { hubManagerListProjection, hubManagerDetailProjection };
