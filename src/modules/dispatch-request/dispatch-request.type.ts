import { z } from 'zod';

import type {
  DeleteOptions,
  GetByScopeOptions,
  PaginatedListOptions,
} from '@/shared/dto/list-options.dto';

export type DispatchRequestDTO = typeof import('./dispatch-request.dto').default;

export type DispatchRequestQueryFilter = z.infer<
  DispatchRequestDTO['getDispatchRequestsList']['query']
>;

export type GetDispatchRequestListOptions = PaginatedListOptions<DispatchRequestQueryFilter>;
export type GetDispatchRequestByIdOptions = GetByScopeOptions;
export type DeleteDispatchRequestOptions = DeleteOptions;
