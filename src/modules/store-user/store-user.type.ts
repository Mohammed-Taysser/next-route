import { z } from 'zod';

import type {
  CreateOptions,
  DeleteOptions,
  GetByScopeOptions,
  PaginatedListOptions,
  UpdateOptions,
} from '@/shared/dto/list-options.dto';

export type StoreUserDTO = typeof import('./store-user.dto').default;

export type StoreUserQueryFilter = z.infer<StoreUserDTO['getStoreUsersList']['query']>;
export type StoreUserCreateBody = z.infer<StoreUserDTO['createStoreUser']['body']>;
export type StoreUserUpdateBody = z.infer<StoreUserDTO['updateStoreUser']['body']>;

export type GetStoreUserListOptions = PaginatedListOptions<StoreUserQueryFilter>;
export type GetStoreUserByIdOptions = GetByScopeOptions;
export type CreateStoreUserOptions = CreateOptions<StoreUserCreateBody>;
export type UpdateStoreUserOptions = UpdateOptions<StoreUserUpdateBody>;
export type DeleteStoreUserOptions = DeleteOptions;
