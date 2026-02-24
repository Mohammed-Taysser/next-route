import { Prisma } from '@/generated';

const dispatchRequestListProjection = Prisma.validator<Prisma.DispatchRequestSelect>()({
  id: true,
  status: true,
  acceptedAt: true,
  createdAt: true,
});

const dispatchRequestDetailProjection = Prisma.validator<Prisma.DispatchRequestSelect>()({
  id: true,
  status: true,
  acceptedAt: true,
  createdAt: true,
  updatedAt: true,
  _count: {
    select: {
      orders: true,
    },
  },
});

export { dispatchRequestListProjection, dispatchRequestDetailProjection };
