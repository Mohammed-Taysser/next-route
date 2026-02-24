import {
  emailSchema,
  nameSchema,
  passwordSchema,
  resourceIdSchema,
  tokenSchema,
} from '@/shared/dto/common.dto';
import { z } from 'zod';

const registerSchema = {
  body: z.object({
    name: nameSchema,
    email: emailSchema,
    password: passwordSchema,
  }),
};

const loginSchema = {
  body: z.object({
    email: emailSchema,
    password: passwordSchema,
  }),
};

const refreshTokenSchema = {
  body: z.object({
    refreshToken: tokenSchema,
  }),
};

const switchUserSchema = {
  body: z.object({
    userId: resourceIdSchema,
  }),
};

const authDTO = {
  login: loginSchema,
  refreshToken: refreshTokenSchema,
  register: registerSchema,
  switchUser: switchUserSchema,
};

export default authDTO;
