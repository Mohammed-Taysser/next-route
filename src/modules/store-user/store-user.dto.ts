import { UserRole } from '@/generated';
import { resourceIdSchema } from '@/shared/dto/filter.dto';
import userDTO from '@/shared/dto/user.dto';
import { z } from 'zod';

const getStoreUsersListSchema = {
  query: userDTO.getUsersList.query.extend({
    storeId: resourceIdSchema.optional(),
  }),
};

const createStoreUserSchema = {
  body: userDTO.createUser.body.extend({
    storeId: resourceIdSchema,
    role: z.literal(UserRole.STORE_USER).default(UserRole.STORE_USER),
  }),
};

const getStoreUserByIdSchema = {
  params: z.object({
    storeUserId: resourceIdSchema,
  }),
};

const updateStoreUserSchema = {
  params: getStoreUserByIdSchema.params,
  body: userDTO.updateUser.body.extend({
    storeId: resourceIdSchema.optional(),
  }),
};

const storeUserDTO = {
  createStoreUser: createStoreUserSchema,
  getStoreUsersList: getStoreUsersListSchema,
  updateStoreUser: updateStoreUserSchema,
  getStoreUserById: getStoreUserByIdSchema,
};

type StoreUserQueryFilter = z.infer<StoreUserDTO['getStoreUsersList']['query']>;
type StoreUserCreateBody = z.infer<StoreUserDTO['createStoreUser']['body']>;
type StoreUserUpdateBody = z.infer<StoreUserDTO['updateStoreUser']['body']>;

export type StoreUserDTO = {
  createStoreUser: typeof createStoreUserSchema;
  getStoreUsersList: typeof getStoreUsersListSchema;
  updateStoreUser: typeof updateStoreUserSchema;
  getStoreUserById: typeof getStoreUserByIdSchema;
};
export type { StoreUserCreateBody, StoreUserQueryFilter, StoreUserUpdateBody };

export default storeUserDTO;
