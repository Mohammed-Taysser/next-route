import {
  basePaginationSchema,
  dateRangeSchema,
  descriptionSchema,
  monthSchema,
  resourceIdArraySchema,
  resourceIdSchema,
  yearSchema,
} from '@/shared/dto/common.dto';
import { z } from 'zod';

const getInvoicesListSchema = {
  query: basePaginationSchema.extend({
    isSubmitted: z.boolean().optional(),
    invoiceNumber: z.string().trim().min(3).max(100).optional(),
    month: monthSchema.optional(),
    year: yearSchema.optional(),
    createdAt: dateRangeSchema.optional(),
    orderIds: resourceIdArraySchema('orderIds').optional(),
    submittedAt: dateRangeSchema.optional(),
  }),
};

const createInvoiceSchema = {
  body: z.object({
    invoiceNumber: z.string().trim().min(3).max(100),
    month: monthSchema,
    year: yearSchema,
    totalAmount: z.number().positive(),
    notes: descriptionSchema.optional(),
    orderIds: resourceIdArraySchema('orderIds').min(1),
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
    totalAmount: z.number().positive().optional(),
    notes: descriptionSchema.optional(),
    orderIds: resourceIdArraySchema('orderIds').optional(),
  }),
};

const invoiceDTO = {
  createInvoice: createInvoiceSchema,
  getInvoicesList: getInvoicesListSchema,
  updateInvoice: updateInvoiceSchema,
  getInvoiceById: getInvoiceByIdSchema,
};

export default invoiceDTO;
