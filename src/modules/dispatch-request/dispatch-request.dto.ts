import { DispatchRequestStatus } from '@/generated';
import { basePaginationSchema, dateRangeSchema, resourceIdSchema } from '@/shared/dto/filter.dto';
import { zodParseEnumList } from '@/shared/utils/zod.utils';
import { z } from 'zod';

const getDispatchRequestsListSchema = {
  query: basePaginationSchema.extend({
    acceptedAt: dateRangeSchema.optional(),
    status: zodParseEnumList(Object.values(DispatchRequestStatus)).optional(),
    createdAt: dateRangeSchema.optional(),
  }),
};

const getDispatchRequestByIdSchema = {
  params: z.object({
    dispatchRequestId: resourceIdSchema,
  }),
};

const dispatchRequestDTO = {
  getDispatchRequestsList: getDispatchRequestsListSchema,
  getDispatchRequestById: getDispatchRequestByIdSchema,
};

export default dispatchRequestDTO;
