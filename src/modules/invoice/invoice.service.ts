import prisma from '@/apps/prisma';
import type { BasicListItem } from '@/shared/dto/list-options.dto';
import { ApiError } from '@/shared/http/api-error.error';
import { errorCodes } from '@/shared/http/error-codes.constant';
import deleteConstraintValidationService from '@/shared/services/delete-constraint-validation.service';
import { StatusCodes } from 'http-status-codes';
import {
  DeleteInvoiceOptions,
  GetInvoiceListOptions,
  InvoiceCreateBody,
  InvoiceQueryFilter,
  UpdateInvoiceOptions,
} from './invoice.type';
import { invoiceDetailProjection, invoiceListProjection } from './invoice.projection';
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
        select: invoiceListProjection,
      }),
      prisma.invoice.count({ where }),
    ]);
  }

  async getInvoiceById(id: bigint) {
    return prisma.invoice.findUnique({ where: { id }, select: invoiceDetailProjection });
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
    await this.validateInvoicePeriodUnique(data.month, data.year);

    return prisma.invoice.create({
      data: {
        invoiceNumber: data.invoiceNumber,
        month: data.month,
        year: data.year,
        totalAmount: data.totalAmount,
        notes: data.notes,
      },
      select: invoiceDetailProjection,
    });
  }

  async updateInvoice(options: UpdateInvoiceOptions) {
    const { id, data } = options;
    const invoice = await this.getInvoiceByIdOrThrow(id);

    const month = data.month ?? invoice.month;
    const year = data.year ?? invoice.year;

    await this.validateInvoicePeriodUnique(month, year, id);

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
      select: invoiceDetailProjection,
    });
  }

  async deleteInvoice(options: DeleteInvoiceOptions) {
    const { id } = options;
    await this.getInvoiceByIdOrThrow(id);
    await this.validateInvoiceCanDelete(id);

    return prisma.invoice.delete({ where: { id }, select: invoiceDetailProjection });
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

  async validateInvoicePeriodUnique(month: number, year: number, excludeInvoiceId?: bigint) {
    const existingInvoice = await prisma.invoice.findFirst({
      where: {
        month,
        year,
        id: excludeInvoiceId ? { not: excludeInvoiceId } : undefined,
      },
      select: { id: true },
    });

    if (existingInvoice) {
      throw new ApiError(
        errorCodes.invoice.periodAlreadyExists,
        `Invoice period already exists for ${month}/${year}`,
        StatusCodes.CONFLICT
      );
    }

    return true;
  }

  async validateInvoiceCanDelete(invoiceId: bigint) {
    const [ordersCount, storesCount] = await Promise.all([
      prisma.order.count({ where: { invoiceId } }),
      prisma.store.count({
        where: {
          invoices: {
            some: { id: invoiceId },
          },
        },
      }),
    ]);

    deleteConstraintValidationService.throwIfInUse('Invoice', invoiceId, [
      { name: 'orders', count: ordersCount },
      { name: 'stores', count: storesCount },
    ]);

    return true;
  }
}

export default new InvoiceService();
