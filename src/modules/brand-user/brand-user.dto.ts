import { UserRole } from '@/generated';
import { resourceIdArraySchema, resourceIdSchema } from '@/shared/dto/common.dto';
import userDTO from '@/shared/dto/user.dto';
import { z } from 'zod';

const getBrandUsersListSchema = {
  query: userDTO.getUsersList.query.extend({
    brandId: resourceIdSchema.optional(),
    storeIds: resourceIdArraySchema('storeIds').optional(),
  }),
};

const createBrandUserSchema = {
  body: userDTO.createUser.body.extend({
    brandId: resourceIdSchema,
    role: z.literal(UserRole.BRAND_USER).default(UserRole.BRAND_USER),
    storeIds: resourceIdArraySchema('storeIds'),
  }),
};

const getBrandUserByIdSchema = {
  params: z.object({
    brandUserId: resourceIdSchema,
  }),
};

const updateBrandUserSchema = {
  params: getBrandUserByIdSchema.params,
  body: userDTO.updateUser.body.extend({
    brandId: resourceIdSchema.optional(),
    storeIds: resourceIdArraySchema('storeIds').optional(),
  }),
};

const brandUserDTO = {
  createBrandUser: createBrandUserSchema,
  getBrandUsersList: getBrandUsersListSchema,
  updateBrandUser: updateBrandUserSchema,
  getBrandUserById: getBrandUserByIdSchema,
};

export default brandUserDTO;
