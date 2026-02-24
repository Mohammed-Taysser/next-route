import { TripStatus } from '@/generated';
import { basePaginationSchema, dateRangeSchema, resourceIdSchema } from '@/shared/dto/common.dto';
import { zodParseEnumList } from '@/shared/utils/zod.utils';
import { z } from 'zod';

const getTripsListSchema = {
  query: basePaginationSchema.extend({
    startedAt: dateRangeSchema.optional(),
    endedAt: dateRangeSchema.optional(),
    status: zodParseEnumList(Object.values(TripStatus)).optional(),
    createdAt: dateRangeSchema.optional(),
  }),
};

const getTripByIdSchema = {
  params: z.object({
    tripId: resourceIdSchema,
  }),
};

const tripDTO = {
  getTripsList: getTripsListSchema,
  getTripById: getTripByIdSchema,
};

export default tripDTO;
