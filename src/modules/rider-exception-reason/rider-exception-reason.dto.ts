import { basePaginationSchema, resourceIdSchema } from '@/shared/dto/filter.dto';
import { z } from 'zod';

const getRiderExceptionReasonsListSchema = {
  query: basePaginationSchema.extend({
    name: z.string().trim().min(3).max(100).optional(),
    isActive: z.boolean().default(true),
  }),
};

const createRiderExceptionReasonSchema = {
  body: z.object({
    name: z.string().trim().min(3).max(100),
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
    name: z.string().trim().min(3).max(100).optional(),
    isActive: z.boolean().optional(),
  }),
};

const riderExceptionReasonDTO = {
  createRiderExceptionReason: createRiderExceptionReasonSchema,
  getRiderExceptionReasonsList: getRiderExceptionReasonsListSchema,
  updateRiderExceptionReason: updateRiderExceptionReasonSchema,
  getRiderExceptionReasonById: getRiderExceptionReasonByIdSchema,
};

type RiderExceptionReasonQueryFilter = z.infer<
  RiderExceptionReasonDTO['getRiderExceptionReasonsList']['query']
>;
type RiderExceptionReasonCreateBody = z.infer<RiderExceptionReasonDTO['createRiderExceptionReason']['body']>;
type RiderExceptionReasonUpdateBody = z.infer<RiderExceptionReasonDTO['updateRiderExceptionReason']['body']>;

export type RiderExceptionReasonDTO = {
  createRiderExceptionReason: typeof createRiderExceptionReasonSchema;
  getRiderExceptionReasonsList: typeof getRiderExceptionReasonsListSchema;
  updateRiderExceptionReason: typeof updateRiderExceptionReasonSchema;
  getRiderExceptionReasonById: typeof getRiderExceptionReasonByIdSchema;
};

export type {
  RiderExceptionReasonCreateBody,
  RiderExceptionReasonQueryFilter,
  RiderExceptionReasonUpdateBody,
};

export default riderExceptionReasonDTO;
