import { UserRole } from '@/generated';
import { resourceIdSchema } from '@/shared/dto/filter.dto';
import { zodUniqueArray } from '@/shared/utils/zod.utils';
import userDTO from '@/shared/dto/user.dto';
import { z } from 'zod';

const getBrandUsersListSchema = {
  query: userDTO.getUsersList.query.extend({
    brandId: resourceIdSchema.optional(),
    storeIds: zodUniqueArray(resourceIdSchema, 'storeIds values must be unique').optional(),
  }),
};

const createBrandUserSchema = {
  body: userDTO.createUser.body.extend({
    brandId: resourceIdSchema,
    role: z.literal(UserRole.BRAND_USER).default(UserRole.BRAND_USER),
    storeIds: zodUniqueArray(resourceIdSchema, 'storeIds values must be unique'),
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
    storeIds: zodUniqueArray(resourceIdSchema, 'storeIds values must be unique').optional(),
  }),
};

const brandUserDTO = {
  createBrandUser: createBrandUserSchema,
  getBrandUsersList: getBrandUsersListSchema,
  updateBrandUser: updateBrandUserSchema,
  getBrandUserById: getBrandUserByIdSchema,
};

type BrandUserQueryFilter = z.infer<BrandUserDTO['getBrandUsersList']['query']>;
type BrandUserCreateBody = z.infer<BrandUserDTO['createBrandUser']['body']>;
type BrandUserUpdateBody = z.infer<BrandUserDTO['updateBrandUser']['body']>;

export type BrandUserDTO = {
  createBrandUser: typeof createBrandUserSchema;
  getBrandUsersList: typeof getBrandUsersListSchema;
  updateBrandUser: typeof updateBrandUserSchema;
  getBrandUserById: typeof getBrandUserByIdSchema;
};
export type { BrandUserCreateBody, BrandUserQueryFilter, BrandUserUpdateBody };

export default brandUserDTO;
