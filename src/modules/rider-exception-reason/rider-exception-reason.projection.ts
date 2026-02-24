import { Prisma } from '@/generated';

const riderExceptionReasonListProjection = Prisma.validator<Prisma.RiderExceptionReasonSelect>()({
  id: true,
  name: true,
  isActive: true,
  createdAt: true,
});

const riderExceptionReasonDetailProjection = Prisma.validator<Prisma.RiderExceptionReasonSelect>()({
  id: true,
  name: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
});

export { riderExceptionReasonListProjection, riderExceptionReasonDetailProjection };
