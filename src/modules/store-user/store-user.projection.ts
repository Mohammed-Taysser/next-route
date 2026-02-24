import { Prisma } from '@/generated';

const storeUserListProjection = Prisma.validator<Prisma.StoreUserSelect>()({
  id: true,
  userId: true,
  storeId: true,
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

const storeUserDetailProjection = Prisma.validator<Prisma.StoreUserSelect>()({
  id: true,
  userId: true,
  storeId: true,
  createdAt: true,
  updatedAt: true,
  store: {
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

export { storeUserListProjection, storeUserDetailProjection };
