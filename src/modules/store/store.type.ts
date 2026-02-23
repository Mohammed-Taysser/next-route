import { z } from 'zod';

import type {
  CreateOptions,
  DeleteOptions,
  GetByScopeOptions,
  PaginatedListOptions,
  UpdateOptions,
} from '@/shared/dto/list-options.dto';

export type StoreDTO = typeof import('./store.dto').default;

export type StoreQueryFilter = z.infer<StoreDTO['getStoresList']['query']>;
export type StoreCreateBody = z.infer<StoreDTO['createStore']['body']>;
export type StoreUpdateBody = z.infer<StoreDTO['updateStore']['body']>;

export type GetStoreListOptions = PaginatedListOptions<StoreQueryFilter>;
export type GetStoreByIdOptions = GetByScopeOptions;
export type CreateStoreOptions = CreateOptions<StoreCreateBody>;
export type UpdateStoreOptions = UpdateOptions<StoreUpdateBody>;
export type DeleteStoreOptions = DeleteOptions;
