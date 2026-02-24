import { Prisma } from '@/generated';

const riderListProjection = Prisma.validator<Prisma.RiderSelect>()({
  id: true,
  userId: true,
  hubId: true,
  hrCode: true,
  isAvailable: true,
  hiringDate: true,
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

const riderDetailProjection = Prisma.validator<Prisma.RiderSelect>()({
  id: true,
  userId: true,
  hubId: true,
  tripId: true,
  nationalityId: true,
  hrCode: true,
  hiringDate: true,
  isAvailable: true,
  createdAt: true,
  updatedAt: true,
  hub: {
    select: {
      id: true,
      name: true,
      isActive: true,
    },
  },
  trip: {
    select: {
      id: true,
      status: true,
      startedAt: true,
      endedAt: true,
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
  _count: {
    select: {
      riderShifts: true,
    },
  },
});

const riderShiftListProjection = Prisma.validator<Prisma.RiderShiftSelect>()({
  id: true,
  riderId: true,
  startedAt: true,
  endedAt: true,
  duration: true,
  createdAt: true,
});

const riderShiftDetailProjection = Prisma.validator<Prisma.RiderShiftSelect>()({
  id: true,
  riderId: true,
  startedAt: true,
  endedAt: true,
  duration: true,
  createdAt: true,
  updatedAt: true,
  _count: {
    select: {
      riderShiftOvertimes: true,
      riderShiftBreaks: true,
    },
  },
});

const riderShiftOvertimeListProjection = Prisma.validator<Prisma.RiderShiftOvertimeSelect>()({
  id: true,
  riderShiftId: true,
  startedAt: true,
  endedAt: true,
  duration: true,
  createdAt: true,
});

const riderShiftOvertimeDetailProjection = Prisma.validator<Prisma.RiderShiftOvertimeSelect>()({
  id: true,
  riderShiftId: true,
  startedAt: true,
  endedAt: true,
  duration: true,
  createdAt: true,
  updatedAt: true,
});

const riderShiftBreakListProjection = Prisma.validator<Prisma.RiderShiftBreakSelect>()({
  id: true,
  riderShiftId: true,
  startedAt: true,
  endedAt: true,
  duration: true,
  createdAt: true,
});

const riderShiftBreakDetailProjection = Prisma.validator<Prisma.RiderShiftBreakSelect>()({
  id: true,
  riderShiftId: true,
  startedAt: true,
  endedAt: true,
  duration: true,
  createdAt: true,
  updatedAt: true,
});

export {
  riderListProjection,
  riderDetailProjection,
  riderShiftListProjection,
  riderShiftDetailProjection,
  riderShiftOvertimeListProjection,
  riderShiftOvertimeDetailProjection,
  riderShiftBreakListProjection,
  riderShiftBreakDetailProjection,
};
