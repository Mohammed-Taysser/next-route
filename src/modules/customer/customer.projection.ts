import { Prisma } from '@/generated';

const customerListProjection = Prisma.validator<Prisma.CustomerSelect>()({
  id: true,
  name: true,
  phone: true,
  isActive: true,
  createdAt: true,
});

const customerDetailProjection = Prisma.validator<Prisma.CustomerSelect>()({
  id: true,
  name: true,
  phone: true,
  isActive: true,
  latitude: true,
  longitude: true,
  address: true,
  createdAt: true,
  updatedAt: true,
  _count: {
    select: {
      orders: true,
    },
  },
});

export { customerListProjection, customerDetailProjection };
