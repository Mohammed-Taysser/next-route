import { z } from 'zod';

import type {
  CreateOptions,
  DeleteOptions,
  GetByScopeOptions,
  PaginatedListOptions,
  UpdateOptions,
} from '@/shared/dto/list-options.dto';

export type PricingTemplateDTO = typeof import('./pricing-template.dto').default;

export type PricingTemplateQueryFilter = z.infer<
  PricingTemplateDTO['getPricingTemplatesList']['query']
>;
export type PricingTemplateCreateBody = z.infer<
  PricingTemplateDTO['createPricingTemplate']['body']
>;
export type PricingTemplateUpdateBody = z.infer<
  PricingTemplateDTO['updatePricingTemplate']['body']
>;

export type GetPricingTemplateListOptions = PaginatedListOptions<PricingTemplateQueryFilter>;
export type GetPricingTemplateByIdOptions = GetByScopeOptions;
export type CreatePricingTemplateOptions = CreateOptions<PricingTemplateCreateBody>;
export type UpdatePricingTemplateOptions = UpdateOptions<PricingTemplateUpdateBody>;
export type DeletePricingTemplateOptions = DeleteOptions;
