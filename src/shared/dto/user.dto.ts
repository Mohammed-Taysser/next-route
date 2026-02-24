import { UserRole } from '@/generated';
import {
  basePaginationSchema,
  dateRangeSchema,
  emailSchema,
  nameSchema,
  passwordSchema,
  phoneSchema,
  queryBooleanSchema,
} from '@/shared/dto/common.dto';
import { z } from 'zod';

const getUsersListSchema = {
  query: basePaginationSchema.extend({
    name: nameSchema.optional(),
    email: emailSchema.optional(),
    createdAt: dateRangeSchema.optional(),
    phone: phoneSchema.optional(),
    isActive: queryBooleanSchema.default(true),
  }),
};

const createUserSchema = {
  body: z.object({
    name: nameSchema,
    email: emailSchema,
    password: passwordSchema,
    phone: phoneSchema,
    role: z.enum(Object.values(UserRole)),
  }),
};

const updateUserSchema = {
  body: z.object({
    name: nameSchema,
    email: emailSchema,
    phone: phoneSchema,
  }),
};

const userDTO = {
  createUser: createUserSchema,
  getUsersList: getUsersListSchema,
  updateUser: updateUserSchema,
};

export type UserDTO = {
  createUser: typeof createUserSchema;
  getUsersList: typeof getUsersListSchema;
  updateUser: typeof updateUserSchema;
};

export default userDTO;
