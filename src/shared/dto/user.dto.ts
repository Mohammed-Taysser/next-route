import { UserRole } from '@/generated';
import { basePaginationSchema, dateRangeSchema, phoneSchema } from '@/shared/dto/filter.dto';
import { z } from 'zod';

const getUsersListSchema = {
  query: basePaginationSchema.extend({
    name: z.string().trim().min(3).max(100).optional(),
    email: z.email().max(100).optional(),
    createdAt: dateRangeSchema.optional(),
    phone: phoneSchema.optional(),
    isActive: z.boolean().default(true),
  }),
};

const createUserSchema = {
  body: z.object({
    name: phoneSchema,
    email: z.email().max(100),
    password: z.string().trim().min(6).max(100),
    phone: phoneSchema,
    role: z.enum(Object.values(UserRole)),
  }),
};

const updateUserSchema = {
  body: z.object({
    name: phoneSchema,
    email: z.email().max(100),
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
