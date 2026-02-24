import {
  basePaginationSchema,
  dateRangeSchema,
  nameSchema,
  queryBooleanSchema,
  resourceIdSchema,
} from '@/shared/dto/common.dto';
import { z } from 'zod';

const getBrandsListSchema = {
  query: basePaginationSchema.extend({
    name: nameSchema.optional(),
    isActive: queryBooleanSchema.default(true),
    maxOrdersPerTrip: z.number().int().optional(),
    isReceiptRequired: queryBooleanSchema.optional(),
    createdAt: dateRangeSchema.optional(),
  }),
};

const createBrandSchema = {
  body: z.object({
    name: nameSchema,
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
    name: nameSchema.optional(),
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
