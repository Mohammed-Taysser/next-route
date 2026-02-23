import { z } from 'zod';

import type {
  CreateOptions,
  DeleteOptions,
  GetByScopeOptions,
  PaginatedListOptions,
  UpdateOptions,
} from '@/shared/dto/list-options.dto';

export type OperatorDTO = typeof import('./operator.dto').default;

export type OperatorQueryFilter = z.infer<OperatorDTO['getOperatorsList']['query']>;
export type OperatorCreateBody = z.infer<OperatorDTO['createOperator']['body']>;
export type OperatorUpdateBody = z.infer<OperatorDTO['updateOperator']['body']>;

export type GetOperatorListOptions = PaginatedListOptions<OperatorQueryFilter>;
export type GetOperatorByIdOptions = GetByScopeOptions;
export type CreateOperatorOptions = CreateOptions<OperatorCreateBody>;
export type UpdateOperatorOptions = UpdateOptions<OperatorUpdateBody>;
export type DeleteOperatorOptions = DeleteOptions;
