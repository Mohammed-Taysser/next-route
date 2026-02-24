import {
  basePaginationSchema,
  dateRangeSchema,
  nameSchema,
  queryBooleanSchema,
  resourceIdSchema,
} from '@/shared/dto/common.dto';
import { z } from 'zod';

const getRiderExceptionReasonsListSchema = {
  query: basePaginationSchema.extend({
    name: nameSchema.optional(),
    isActive: queryBooleanSchema.default(true),
    createdAt: dateRangeSchema.optional(),
  }),
};

const createRiderExceptionReasonSchema = {
  body: z.object({
    name: nameSchema,
    isActive: z.boolean().optional(),
  }),
};

const getRiderExceptionReasonByIdSchema = {
  params: z.object({
    riderExceptionReasonId: resourceIdSchema,
  }),
};

const updateRiderExceptionReasonSchema = {
  params: getRiderExceptionReasonByIdSchema.params,
  body: z.object({
    name: nameSchema.optional(),
    isActive: z.boolean().optional(),
  }),
};

const riderExceptionReasonDTO = {
  createRiderExceptionReason: createRiderExceptionReasonSchema,
  getRiderExceptionReasonsList: getRiderExceptionReasonsListSchema,
  updateRiderExceptionReason: updateRiderExceptionReasonSchema,
  getRiderExceptionReasonById: getRiderExceptionReasonByIdSchema,
};

export default riderExceptionReasonDTO;
