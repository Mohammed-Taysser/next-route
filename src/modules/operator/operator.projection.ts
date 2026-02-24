import { Prisma } from '@/generated';

const operatorListProjection = Prisma.validator<Prisma.OperatorSelect>()({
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

const operatorDetailProjection = Prisma.validator<Prisma.OperatorSelect>()({
  id: true,
  userId: true,
  createdAt: true,
  updatedAt: true,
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

export { operatorListProjection, operatorDetailProjection };
