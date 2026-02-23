import { basePaginationSchema, dateRangeSchema, resourceIdSchema } from '@/shared/dto/filter.dto';
import { z } from 'zod';

const getStoreExceptionReasonsListSchema = {
  query: basePaginationSchema.extend({
    name: z.string().trim().min(3).max(100).optional(),
    isActive: z.boolean().default(true),
    createdAt: dateRangeSchema.optional(),
  }),
};

const createStoreExceptionReasonSchema = {
  body: z.object({
    name: z.string().trim().min(3).max(100),
    isActive: z.boolean().optional(),
  }),
};

const getStoreExceptionReasonByIdSchema = {
  params: z.object({
    storeExceptionReasonId: resourceIdSchema,
  }),
};

const updateStoreExceptionReasonSchema = {
  params: getStoreExceptionReasonByIdSchema.params,
  body: z.object({
    name: z.string().trim().min(3).max(100).optional(),
    isActive: z.boolean().optional(),
  }),
};

const storeExceptionReasonDTO = {
  createStoreExceptionReason: createStoreExceptionReasonSchema,
  getStoreExceptionReasonsList: getStoreExceptionReasonsListSchema,
  updateStoreExceptionReason: updateStoreExceptionReasonSchema,
  getStoreExceptionReasonById: getStoreExceptionReasonByIdSchema,
};

export default storeExceptionReasonDTO;
