import { UserRole } from '@/generated';
import { dateRangeSchema, resourceIdSchema } from '@/shared/dto/filter.dto';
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
};

type RiderQueryFilter = z.infer<RiderDTO['getRidersList']['query']>;
type RiderCreateBody = z.infer<RiderDTO['createRider']['body']>;
type RiderUpdateBody = z.infer<RiderDTO['updateRider']['body']>;

export type RiderDTO = {
  createRider: typeof createRiderSchema;
  getRidersList: typeof getRidersListSchema;
  updateRider: typeof updateRiderSchema;
  getRiderById: typeof getRiderByIdSchema;
};
export type { RiderQueryFilter, RiderCreateBody, RiderUpdateBody };

export default riderDTO;
