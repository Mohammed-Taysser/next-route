import { z } from 'zod';

import type {
  CreateOptions,
  DeleteOptions,
  GetByScopeOptions,
  PaginatedListOptions,
  UpdateOptions,
} from '@/shared/dto/list-options.dto';

export type StoreExceptionReasonDTO = typeof import('./store-exception-reason.dto').default;

export type StoreExceptionReasonQueryFilter = z.infer<
  StoreExceptionReasonDTO['getStoreExceptionReasonsList']['query']
>;
export type StoreExceptionReasonCreateBody = z.infer<
  StoreExceptionReasonDTO['createStoreExceptionReason']['body']
>;
export type StoreExceptionReasonUpdateBody = z.infer<
  StoreExceptionReasonDTO['updateStoreExceptionReason']['body']
>;

export type GetStoreExceptionReasonListOptions =
  PaginatedListOptions<StoreExceptionReasonQueryFilter>;
export type GetStoreExceptionReasonByIdOptions = GetByScopeOptions;
export type CreateStoreExceptionReasonOptions = CreateOptions<StoreExceptionReasonCreateBody>;
export type UpdateStoreExceptionReasonOptions = UpdateOptions<StoreExceptionReasonUpdateBody>;
export type DeleteStoreExceptionReasonOptions = DeleteOptions;
