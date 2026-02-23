import { UserRole } from '@/generated';
import { resourceIdSchema } from '@/shared/dto/filter.dto';
import userDTO from '@/shared/dto/user.dto';
import { z } from 'zod';

const getOperatorsListSchema = {
  query: userDTO.getUsersList.query,
};

const createOperatorSchema = {
  body: userDTO.createUser.body.extend({
    role: z.literal(UserRole.OPERATOR).default(UserRole.OPERATOR),
  }),
};

const getOperatorByIdSchema = {
  params: z.object({
    operatorId: resourceIdSchema,
  }),
};

const updateOperatorSchema = {
  params: getOperatorByIdSchema.params,
  body: userDTO.updateUser.body,
};

const operatorDTO = {
  createOperator: createOperatorSchema,
  getOperatorsList: getOperatorsListSchema,
  updateOperator: updateOperatorSchema,
  getOperatorById: getOperatorByIdSchema,
};

export default operatorDTO;
