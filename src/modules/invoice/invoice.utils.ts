import { Prisma } from '@/generated';
import { InvoiceQueryFilter } from './invoice.type';
import { toDateTimeFilter } from '@/shared/utils/prisma.utils';

const buildInvoiceFilters = (filters: InvoiceQueryFilter): Prisma.InvoiceWhereInput => {
  const where: Prisma.InvoiceWhereInput = {
    isSubmitted: filters.isSubmitted,

    invoiceNumber: {
      contains: filters.invoiceNumber,
      mode: 'insensitive',
    },

    submittedAt: toDateTimeFilter(filters.submittedAt),

    month: filters.month,
    year: filters.year,

    orders: {
      some: {
        id: {
          in: filters.orderIds,
        },
      },
    },

    createdAt: toDateTimeFilter(filters.createdAt),
  };

  return where;
};

export { buildInvoiceFilters };
