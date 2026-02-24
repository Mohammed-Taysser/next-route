import { Prisma } from '@/generated';

const brandUserListProjection = Prisma.validator<Prisma.BrandUserSelect>()({
  id: true,
  userId: true,
  brandId: true,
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

const brandUserDetailProjection = Prisma.validator<Prisma.BrandUserSelect>()({
  id: true,
  userId: true,
  brandId: true,
  createdAt: true,
  updatedAt: true,
  brand: {
    select: {
      id: true,
      name: true,
      isActive: true,
    },
  },
  stores: {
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

export { brandUserListProjection, brandUserDetailProjection };
