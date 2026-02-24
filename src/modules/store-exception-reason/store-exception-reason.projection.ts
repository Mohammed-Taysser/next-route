import { Prisma } from '@/generated';

const storeExceptionReasonListProjection = Prisma.validator<Prisma.StoreExceptionReasonSelect>()({
  id: true,
  name: true,
  isActive: true,
  createdAt: true,
});

const storeExceptionReasonDetailProjection = Prisma.validator<Prisma.StoreExceptionReasonSelect>()({
  id: true,
  name: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
});

export { storeExceptionReasonListProjection, storeExceptionReasonDetailProjection };
