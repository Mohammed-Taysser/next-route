import { z } from 'zod';

import type {
  CreateOptions,
  DeleteOptions,
  GetByScopeOptions,
  PaginatedListOptions,
  UpdateOptions,
} from '@/shared/dto/list-options.dto';

export type BrandUserDTO = typeof import('./brand-user.dto').default;

export type BrandUserQueryFilter = z.infer<BrandUserDTO['getBrandUsersList']['query']>;
export type BrandUserCreateBody = z.infer<BrandUserDTO['createBrandUser']['body']>;
export type BrandUserUpdateBody = z.infer<BrandUserDTO['updateBrandUser']['body']>;

export type GetBrandUserListOptions = PaginatedListOptions<BrandUserQueryFilter>;
export type GetBrandUserByIdOptions = GetByScopeOptions;
export type CreateBrandUserOptions = CreateOptions<BrandUserCreateBody>;
export type UpdateBrandUserOptions = UpdateOptions<BrandUserUpdateBody>;
export type DeleteBrandUserOptions = DeleteOptions;
