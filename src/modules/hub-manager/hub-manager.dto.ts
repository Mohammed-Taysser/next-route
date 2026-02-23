import { UserRole } from '@/generated';
import { resourceIdSchema } from '@/shared/dto/filter.dto';
import { zodUniqueArray } from '@/shared/utils/zod.utils';
import userDTO from '@/shared/dto/user.dto';
import { z } from 'zod';

const getHubManagersListSchema = {
  query: userDTO.getUsersList.query,
};

const createHubManagerSchema = {
  body: userDTO.createUser.body.extend({
    hubIds: zodUniqueArray(resourceIdSchema, 'hubIds values must be unique'),
    role: z.literal(UserRole.HUB_MANAGER).default(UserRole.HUB_MANAGER),
  }),
};

const getHubManagerByIdSchema = {
  params: z.object({
    hubManagerId: resourceIdSchema,
  }),
};

const updateHubManagerSchema = {
  params: getHubManagerByIdSchema.params,
  body: userDTO.updateUser.body.extend({
    hubIds: zodUniqueArray(resourceIdSchema, 'hubIds values must be unique'),
  }),
};

const hubManagerDTO = {
  createHubManager: createHubManagerSchema,
  getHubManagersList: getHubManagersListSchema,
  updateHubManager: updateHubManagerSchema,
  getHubManagerById: getHubManagerByIdSchema,
};

type HubManagerQueryFilter = z.infer<HubManagerDTO['getHubManagersList']['query']>;
type HubManagerCreateBody = z.infer<HubManagerDTO['createHubManager']['body']>;
type HubManagerUpdateBody = z.infer<HubManagerDTO['updateHubManager']['body']>;

export type HubManagerDTO = {
  createHubManager: typeof createHubManagerSchema;
  getHubManagersList: typeof getHubManagersListSchema;
  updateHubManager: typeof updateHubManagerSchema;
  getHubManagerById: typeof getHubManagerByIdSchema;
};
export type { HubManagerCreateBody, HubManagerQueryFilter, HubManagerUpdateBody };

export default hubManagerDTO;
