import {
  basePaginationSchema,
  dateRangeSchema,
  monthSchema,
  resourceIdSchema,
  yearSchema,
} from '@/shared/dto/filter.dto';
import { zodUniqueArray } from '@/shared/utils/zod.utils';
import { z } from 'zod';

const getInvoicesListSchema = {
  query: basePaginationSchema.extend({
    isSubmitted: z.boolean().optional(),
    invoiceNumber: z.string().trim().min(3).max(100).optional(),
    month: monthSchema.optional(),
    year: yearSchema.optional(),
    createdAt: dateRangeSchema.optional(),
    orderIds: zodUniqueArray(resourceIdSchema, 'orderIds values must be unique').optional(),
    submittedAt: dateRangeSchema.optional(),
  }),
};

const createInvoiceSchema = {
  body: z.object({
    invoiceNumber: z.string().trim().min(3).max(100),
    month: monthSchema,
    year: yearSchema,
    totalAmount: z.number().int(),
    notes: z.string().trim().min(3).max(100).optional(),
    orderIds: zodUniqueArray(resourceIdSchema, 'orderIds values must be unique').min(1),
  }),
};

const getInvoiceByIdSchema = {
  params: z.object({
    invoiceId: resourceIdSchema,
  }),
};

const updateInvoiceSchema = {
  params: getInvoiceByIdSchema.params,
  body: z.object({
    invoiceNumber: z.string().trim().min(3).max(100).optional(),
    month: monthSchema.optional(),
    year: yearSchema.optional(),
    totalAmount: z.number().int().optional(),
    notes: z.string().trim().min(3).max(100).optional(),
    orderIds: zodUniqueArray(resourceIdSchema, 'orderIds values must be unique').optional(),
  }),
};

const invoiceDTO = {
  createInvoice: createInvoiceSchema,
  getInvoicesList: getInvoicesListSchema,
  updateInvoice: updateInvoiceSchema,
  getInvoiceById: getInvoiceByIdSchema,
};

type InvoiceQueryFilter = z.infer<InvoiceDTO['getInvoicesList']['query']>;
type InvoiceCreateBody = z.infer<InvoiceDTO['createInvoice']['body']>;
type InvoiceUpdateBody = z.infer<InvoiceDTO['updateInvoice']['body']>;

export type InvoiceDTO = {
  createInvoice: typeof createInvoiceSchema;
  getInvoicesList: typeof getInvoicesListSchema;
  updateInvoice: typeof updateInvoiceSchema;
  getInvoiceById: typeof getInvoiceByIdSchema;
};
export type { InvoiceCreateBody, InvoiceQueryFilter, InvoiceUpdateBody };

export default invoiceDTO;
