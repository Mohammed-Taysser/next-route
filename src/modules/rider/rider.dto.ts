import { UserRole } from '@/generated';
import { basePaginationSchema, dateRangeSchema, resourceIdSchema } from '@/shared/dto/filter.dto';
import userDTO from '@/shared/dto/user.dto';
import { z } from 'zod';

const getRidersListSchema = {
  query: userDTO.getUsersList.query.extend({
    hiringDate: dateRangeSchema.optional(),
    nationalityId: z.string().trim().length(14).optional(),
  }),
};

const createRiderSchema = {
  body: userDTO.createUser.body.extend({
    hubId: resourceIdSchema,
    nationalityId: z.string().trim().length(14),
    hrCode: z.string().trim().min(5).max(100),
    role: z.literal(UserRole.RIDER),
    hiringDate: z.coerce.date(),
  }),
};

const getRiderByIdSchema = {
  params: z.object({
    riderId: resourceIdSchema,
  }),
};

const getRiderShiftsListSchema = {
  params: getRiderByIdSchema.params,
  query: basePaginationSchema.extend({
    startedAt: dateRangeSchema.optional(),
    endedAt: dateRangeSchema.optional(),
    createdAt: dateRangeSchema.optional(),
  }),
};

const getRiderShiftByIdSchema = {
  params: getRiderByIdSchema.params.extend({
    riderShiftId: resourceIdSchema,
  }),
};

const getRiderShiftOvertimesListSchema = {
  params: getRiderShiftByIdSchema.params,
  query: basePaginationSchema.extend({
    startedAt: dateRangeSchema.optional(),
    endedAt: dateRangeSchema.optional(),
    createdAt: dateRangeSchema.optional(),
  }),
};

const getRiderShiftOvertimeByIdSchema = {
  params: getRiderShiftByIdSchema.params.extend({
    riderShiftOvertimeId: resourceIdSchema,
  }),
};

const getRiderShiftBreaksListSchema = {
  params: getRiderShiftByIdSchema.params,
  query: basePaginationSchema.extend({
    startedAt: dateRangeSchema.optional(),
    endedAt: dateRangeSchema.optional(),
    createdAt: dateRangeSchema.optional(),
  }),
};

const getRiderShiftBreakByIdSchema = {
  params: getRiderShiftByIdSchema.params.extend({
    riderShiftBreakId: resourceIdSchema,
  }),
};

const riderShiftTimeRangeSchema = z
  .object({
    startedAt: z.coerce.date(),
    endedAt: z.coerce.date(),
    duration: z.number().min(0).optional(),
  })
  .refine((data) => data.endedAt >= data.startedAt, {
    message: 'endedAt must be greater than or equal to startedAt',
    path: ['endedAt'],
  });

const riderShiftTimeRangeUpdateSchema = z
  .object({
    startedAt: z.coerce.date().optional(),
    endedAt: z.coerce.date().optional(),
    duration: z.number().min(0).optional(),
  })
  .refine((data) => !data.startedAt || !data.endedAt || data.endedAt >= data.startedAt, {
    message: 'endedAt must be greater than or equal to startedAt',
    path: ['endedAt'],
  });

const createRiderShiftSchema = {
  params: getRiderByIdSchema.params,
  body: riderShiftTimeRangeSchema,
};

const updateRiderShiftSchema = {
  params: getRiderShiftByIdSchema.params,
  body: riderShiftTimeRangeUpdateSchema,
};

const createRiderShiftOvertimeSchema = {
  params: getRiderShiftByIdSchema.params,
  body: riderShiftTimeRangeSchema,
};

const updateRiderShiftOvertimeSchema = {
  params: getRiderShiftOvertimeByIdSchema.params,
  body: riderShiftTimeRangeUpdateSchema,
};

const createRiderShiftBreakSchema = {
  params: getRiderShiftByIdSchema.params,
  body: riderShiftTimeRangeSchema,
};

const updateRiderShiftBreakSchema = {
  params: getRiderShiftBreakByIdSchema.params,
  body: riderShiftTimeRangeUpdateSchema,
};

const updateRiderSchema = {
  params: getRiderByIdSchema.params,
  body: userDTO.updateUser.body.extend({
    hubId: resourceIdSchema.optional(),
    nationalityId: z.string().trim().length(14).optional(),
    hrCode: z.string().trim().min(5).max(100).optional(),
    hiringDate: z.coerce.date().optional(),
  }),
};

const riderDTO = {
  createRider: createRiderSchema,
  getRidersList: getRidersListSchema,
  updateRider: updateRiderSchema,
  getRiderById: getRiderByIdSchema,
  getRiderShiftsList: getRiderShiftsListSchema,
  getRiderShiftById: getRiderShiftByIdSchema,
  createRiderShift: createRiderShiftSchema,
  updateRiderShift: updateRiderShiftSchema,
  getRiderShiftOvertimesList: getRiderShiftOvertimesListSchema,
  getRiderShiftOvertimeById: getRiderShiftOvertimeByIdSchema,
  createRiderShiftOvertime: createRiderShiftOvertimeSchema,
  updateRiderShiftOvertime: updateRiderShiftOvertimeSchema,
  getRiderShiftBreaksList: getRiderShiftBreaksListSchema,
  getRiderShiftBreakById: getRiderShiftBreakByIdSchema,
  createRiderShiftBreak: createRiderShiftBreakSchema,
  updateRiderShiftBreak: updateRiderShiftBreakSchema,
};

type RiderQueryFilter = z.infer<RiderDTO['getRidersList']['query']>;
type RiderCreateBody = z.infer<RiderDTO['createRider']['body']>;
type RiderUpdateBody = z.infer<RiderDTO['updateRider']['body']>;
type RiderShiftQueryFilter = z.infer<RiderDTO['getRiderShiftsList']['query']>;
type RiderShiftCreateBody = z.infer<RiderDTO['createRiderShift']['body']>;
type RiderShiftUpdateBody = z.infer<RiderDTO['updateRiderShift']['body']>;
type RiderShiftOvertimeQueryFilter = z.infer<RiderDTO['getRiderShiftOvertimesList']['query']>;
type RiderShiftOvertimeCreateBody = z.infer<RiderDTO['createRiderShiftOvertime']['body']>;
type RiderShiftOvertimeUpdateBody = z.infer<RiderDTO['updateRiderShiftOvertime']['body']>;
type RiderShiftBreakQueryFilter = z.infer<RiderDTO['getRiderShiftBreaksList']['query']>;
type RiderShiftBreakCreateBody = z.infer<RiderDTO['createRiderShiftBreak']['body']>;
type RiderShiftBreakUpdateBody = z.infer<RiderDTO['updateRiderShiftBreak']['body']>;

export type RiderDTO = {
  createRider: typeof createRiderSchema;
  getRidersList: typeof getRidersListSchema;
  updateRider: typeof updateRiderSchema;
  getRiderById: typeof getRiderByIdSchema;
  getRiderShiftsList: typeof getRiderShiftsListSchema;
  getRiderShiftById: typeof getRiderShiftByIdSchema;
  createRiderShift: typeof createRiderShiftSchema;
  updateRiderShift: typeof updateRiderShiftSchema;
  getRiderShiftOvertimesList: typeof getRiderShiftOvertimesListSchema;
  getRiderShiftOvertimeById: typeof getRiderShiftOvertimeByIdSchema;
  createRiderShiftOvertime: typeof createRiderShiftOvertimeSchema;
  updateRiderShiftOvertime: typeof updateRiderShiftOvertimeSchema;
  getRiderShiftBreaksList: typeof getRiderShiftBreaksListSchema;
  getRiderShiftBreakById: typeof getRiderShiftBreakByIdSchema;
  createRiderShiftBreak: typeof createRiderShiftBreakSchema;
  updateRiderShiftBreak: typeof updateRiderShiftBreakSchema;
};
export type {
  RiderQueryFilter,
  RiderCreateBody,
  RiderUpdateBody,
  RiderShiftQueryFilter,
  RiderShiftCreateBody,
  RiderShiftUpdateBody,
  RiderShiftOvertimeQueryFilter,
  RiderShiftOvertimeCreateBody,
  RiderShiftOvertimeUpdateBody,
  RiderShiftBreakQueryFilter,
  RiderShiftBreakCreateBody,
  RiderShiftBreakUpdateBody,
};

export default riderDTO;
