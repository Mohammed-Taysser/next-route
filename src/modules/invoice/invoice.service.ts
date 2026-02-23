import prisma from '@/apps/prisma';
import type { BasicListItem } from '@/shared/dto/list-options.dto';
import { ApiError } from '@/shared/http/apiError.error';
import { errorCodes } from '@/shared/http/errorCodes.constant';
import { StatusCodes } from 'http-status-codes';
import {
  DeleteInvoiceOptions,
  GetInvoiceListOptions,
  InvoiceCreateBody,
  InvoiceQueryFilter,
  UpdateInvoiceOptions,
} from './invoice.type';
import { buildInvoiceFilters } from './invoice.utils';

class InvoiceService {
  async getInvoiceBasicList(filters: InvoiceQueryFilter): Promise<BasicListItem[]> {
    const where = buildInvoiceFilters(filters);

    return prisma.invoice
      .findMany({
        select: {
          id: true,
          invoiceNumber: true,
        },
        where,
      })
      .then((invoices) => invoices.map((i) => ({ id: i.id, name: i.invoiceNumber })));
  }

  async getInvoiceList(options: GetInvoiceListOptions) {
    const { page, limit, filters } = options;

    const skip = (page - 1) * limit;

    const where = buildInvoiceFilters(filters);

    return prisma.$transaction([
      prisma.invoice.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        where,
      }),
      prisma.invoice.count({ where }),
    ]);
  }

  async getInvoiceById(id: bigint) {
    return prisma.invoice.findUnique({ where: { id } });
  }

  async getInvoiceByIdOrThrow(id: bigint) {
    const invoice = await this.getInvoiceById(id);

    if (!invoice) {
      throw new ApiError(errorCodes.invoice.notFound, 'Invoice not found', StatusCodes.NOT_FOUND);
    }

    return invoice;
  }

  async createInvoice(data: InvoiceCreateBody) {
    await this.validateOrdersExist(data.orderIds);

    return prisma.invoice.create({
      data: {
        invoiceNumber: data.invoiceNumber,
        month: data.month,
        year: data.year,
        totalAmount: data.totalAmount,
        notes: data.notes,
      },
    });
  }

  async updateInvoice(options: UpdateInvoiceOptions) {
    const { id, data } = options;
    await this.getInvoiceByIdOrThrow(id);

    if (data.orderIds) {
      await this.validateOrdersExist(data.orderIds);
    }

    return prisma.invoice.update({
      where: { id },
      data: {
        invoiceNumber: data.invoiceNumber,
        month: data.month,
        year: data.year,
        totalAmount: data.totalAmount,
        notes: data.notes,
      },
    });
  }

  async deleteInvoice(options: DeleteInvoiceOptions) {
    const { id } = options;
    await this.getInvoiceByIdOrThrow(id);

    return prisma.invoice.delete({ where: { id } });
  }

  async validateOrdersExist(orderIds: bigint[]) {
    const existingOrders = await prisma.order.findMany({
      where: { id: { in: orderIds } },
      select: { id: true },
    });

    const existingIds = new Set(existingOrders.map((h) => h.id));

    const invalidIds = orderIds.filter((id) => !existingIds.has(id));

    if (invalidIds.length > 0) {
      throw new ApiError(
        errorCodes.order.notFound,
        `Invalid order IDs: ${invalidIds.join(' | ')}`,
        StatusCodes.NOT_FOUND
      );
    }

    return true;
  }
}

export default new InvoiceService();
