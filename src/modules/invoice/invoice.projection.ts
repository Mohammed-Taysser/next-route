import { Prisma } from '@/generated';

const invoiceListProjection = Prisma.validator<Prisma.InvoiceSelect>()({
  id: true,
  invoiceNumber: true,
  month: true,
  year: true,
  totalAmount: true,
  isSubmitted: true,
  createdAt: true,
});

const invoiceDetailProjection = Prisma.validator<Prisma.InvoiceSelect>()({
  id: true,
  invoiceNumber: true,
  month: true,
  year: true,
  totalAmount: true,
  notes: true,
  isSubmitted: true,
  submittedAt: true,
  createdAt: true,
  updatedAt: true,
  _count: {
    select: {
      orders: true,
      stores: true,
    },
  },
});

export { invoiceListProjection, invoiceDetailProjection };
