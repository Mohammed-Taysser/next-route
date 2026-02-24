import { UserRole } from '@/generated';
import { resourceIdArraySchema, resourceIdSchema } from '@/shared/dto/common.dto';
import userDTO from '@/shared/dto/user.dto';
import { z } from 'zod';

const getHubManagersListSchema = {
  query: userDTO.getUsersList.query,
};

const createHubManagerSchema = {
  body: userDTO.createUser.body.extend({
    hubIds: resourceIdArraySchema('hubIds'),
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
    hubIds: resourceIdArraySchema('hubIds'),
  }),
};

const hubManagerDTO = {
  createHubManager: createHubManagerSchema,
  getHubManagersList: getHubManagersListSchema,
  updateHubManager: updateHubManagerSchema,
  getHubManagerById: getHubManagerByIdSchema,
};

export default hubManagerDTO;
