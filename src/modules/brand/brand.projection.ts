import { Prisma } from '@/generated';

const brandListProjection = Prisma.validator<Prisma.BrandSelect>()({
  id: true,
  name: true,
  isActive: true,
  createdAt: true,
});

const brandDetailProjection = Prisma.validator<Prisma.BrandSelect>()({
  id: true,
  name: true,
  isActive: true,
  maxOrdersPerTrip: true,
  isReceiptRequired: true,
  createdAt: true,
  updatedAt: true,
  _count: {
    select: {
      stores: true,
      brandUsers: true,
    },
  },
});

export { brandListProjection, brandDetailProjection };
