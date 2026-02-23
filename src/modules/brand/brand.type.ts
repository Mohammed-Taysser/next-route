import { z } from 'zod';

import type {
  CreateOptions,
  DeleteOptions,
  GetByScopeOptions,
  PaginatedListOptions,
  UpdateOptions,
} from '@/shared/dto/list-options.dto';

export type BrandDTO = typeof import('./brand.dto').default;

export type BrandQueryFilter = z.infer<BrandDTO['getBrandsList']['query']>;
export type BrandCreateBody = z.infer<BrandDTO['createBrand']['body']>;
export type BrandUpdateBody = z.infer<BrandDTO['updateBrand']['body']>;

export type GetBrandListOptions = PaginatedListOptions<BrandQueryFilter>;
export type GetBrandByIdOptions = GetByScopeOptions;
export type CreateBrandOptions = CreateOptions<BrandCreateBody>;
export type UpdateBrandOptions = UpdateOptions<BrandUpdateBody>;
export type DeleteBrandOptions = DeleteOptions;
