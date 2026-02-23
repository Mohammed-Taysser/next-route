import { z } from 'zod';

import type {
  CreateOptions,
  DeleteOptions,
  GetByScopeOptions,
  PaginatedListOptions,
  UpdateOptions,
} from '@/shared/dto/list-options.dto';

export type PricingListDTO = typeof import('./pricing-list.dto').default;

export type PricingListQueryFilter = z.infer<PricingListDTO['getPricingListsList']['query']>;
export type PricingListCreateBody = z.infer<PricingListDTO['createPricingList']['body']>;
export type PricingListUpdateBody = z.infer<PricingListDTO['updatePricingList']['body']>;

export type GetPricingListListOptions = PaginatedListOptions<PricingListQueryFilter>;
export type GetPricingListByIdOptions = GetByScopeOptions;
export type CreatePricingListOptions = CreateOptions<PricingListCreateBody>;
export type UpdatePricingListOptions = UpdateOptions<PricingListUpdateBody>;
export type DeletePricingListOptions = DeleteOptions;
