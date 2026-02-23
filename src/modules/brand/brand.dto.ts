import { basePaginationSchema, resourceIdSchema } from '@/shared/dto/filter.dto';
import { z } from 'zod';

const getBrandsListSchema = {
  query: basePaginationSchema.extend({
    name: z.string().trim().min(3).max(100).optional(),
    isActive: z.boolean().default(true),
    maxOrdersPerTrip: z.number().int().optional(),
    isReceiptRequired: z.boolean().optional(),
  }),
};

const createBrandSchema = {
  body: z.object({
    name: z.string().trim().min(3).max(100),
    isActive: z.boolean().optional(),
    maxOrdersPerTrip: z.number().int().optional(),
    isReceiptRequired: z.boolean().optional(),
  }),
};

const getBrandByIdSchema = {
  params: z.object({
    brandId: resourceIdSchema,
  }),
};

const updateBrandSchema = {
  params: getBrandByIdSchema.params,
  body: z.object({
    name: z.string().trim().min(3).max(100).optional(),
    isActive: z.boolean().optional(),
    maxOrdersPerTrip: z.number().int().optional(),
    isReceiptRequired: z.boolean().optional(),
  }),
};

const brandDTO = {
  createBrand: createBrandSchema,
  getBrandsList: getBrandsListSchema,
  updateBrand: updateBrandSchema,
  getBrandById: getBrandByIdSchema,
};

type BrandQueryFilter = z.infer<BrandDTO['getBrandsList']['query']>;
type BrandCreateBody = z.infer<BrandDTO['createBrand']['body']>;
type BrandUpdateBody = z.infer<BrandDTO['updateBrand']['body']>;

export type BrandDTO = {
  createBrand: typeof createBrandSchema;
  getBrandsList: typeof getBrandsListSchema;
  updateBrand: typeof updateBrandSchema;
  getBrandById: typeof getBrandByIdSchema;
};
export type { BrandCreateBody, BrandQueryFilter, BrandUpdateBody };

export default brandDTO;
