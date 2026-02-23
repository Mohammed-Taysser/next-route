import { basePaginationSchema, dateRangeSchema, resourceIdSchema } from '@/shared/dto/filter.dto';
import { z } from 'zod';

const getBrandsListSchema = {
  query: basePaginationSchema.extend({
    name: z.string().trim().min(3).max(100).optional(),
    isActive: z.boolean().default(true),
    maxOrdersPerTrip: z.number().int().optional(),
    isReceiptRequired: z.boolean().optional(),
    createdAt: dateRangeSchema.optional(),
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

export default brandDTO;
