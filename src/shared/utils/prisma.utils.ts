import { Prisma } from '@/generated';
import { DateRangeInput } from '@/types/express';

const toDateTimeFilter = (range?: DateRangeInput): Prisma.DateTimeFilter | undefined => {
  if (!range || (!range.startDate && !range.endDate)) {
    return undefined;
  }

  const filter: Prisma.DateTimeFilter = {};

  if (range.startDate) {
    filter.gte = range.startDate;
  }

  if (range.endDate) {
    filter.lte = range.endDate;
  }

  return filter;
};

function connectIfExists<T>(id?: T) {
  if (id === undefined || id === null) return undefined;
  return { connect: { id } };
}

export { toDateTimeFilter, connectIfExists };
