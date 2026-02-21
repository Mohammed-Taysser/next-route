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

type OperatorQueryFilter = z.infer<OperatorDTO['getOperatorsList']['query']>;
type OperatorCreateBody = z.infer<OperatorDTO['createOperator']['body']>;
type OperatorUpdateBody = z.infer<OperatorDTO['updateOperator']['body']>;

export type OperatorDTO = {
  createOperator: typeof createOperatorSchema;
  getOperatorsList: typeof getOperatorsListSchema;
  updateOperator: typeof updateOperatorSchema;
  getOperatorById: typeof getOperatorByIdSchema;
};
export type { OperatorCreateBody, OperatorQueryFilter, OperatorUpdateBody };

export default operatorDTO;
