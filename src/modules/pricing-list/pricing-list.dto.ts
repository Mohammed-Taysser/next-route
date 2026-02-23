import { basePaginationSchema, dateRangeSchema, resourceIdSchema } from '@/shared/dto/filter.dto';
import { z } from 'zod';

const pricingListZoneSchema = z.object({
  zoneId: resourceIdSchema,
  price: z.number().min(0),
});

const zonesListSchema = z
  .array(pricingListZoneSchema)
  .min(1)
  .refine((zones) => new Set(zones.map((zone) => zone.zoneId.toString())).size === zones.length, {
    message: 'zones.zoneId values must be unique',
  });

const getPricingListsListSchema = {
  query: basePaginationSchema.extend({
    name: z.string().trim().min(3).max(100).optional(),
    isActive: z.boolean().optional(),
    storeId: resourceIdSchema.optional(),
    pricingTemplateId: resourceIdSchema.optional(),
    zoneIds: z.array(resourceIdSchema).optional(),
    createdAt: dateRangeSchema.optional(),
  }),
};

const getPricingListByIdSchema = {
  params: z.object({
    pricingListId: resourceIdSchema,
  }),
};

const createPricingListSchema = {
  body: z.object({
    name: z.string().trim().min(3).max(100),
    isActive: z.boolean().optional(),
    storeId: resourceIdSchema,
    pricingTemplateId: resourceIdSchema,
    zones: zonesListSchema,
  }),
};

const updatePricingListSchema = {
  params: getPricingListByIdSchema.params,
  body: z.object({
    name: z.string().trim().min(3).max(100).optional(),
    isActive: z.boolean().optional(),
    storeId: resourceIdSchema.optional(),
    pricingTemplateId: resourceIdSchema.optional(),
    zones: zonesListSchema.optional(),
  }),
};

const pricingListDTO = {
  createPricingList: createPricingListSchema,
  getPricingListsList: getPricingListsListSchema,
  getPricingListById: getPricingListByIdSchema,
  updatePricingList: updatePricingListSchema,
};

type PricingListQueryFilter = z.infer<PricingListDTO['getPricingListsList']['query']>;
type PricingListCreateBody = z.infer<PricingListDTO['createPricingList']['body']>;
type PricingListUpdateBody = z.infer<PricingListDTO['updatePricingList']['body']>;

export type PricingListDTO = {
  createPricingList: typeof createPricingListSchema;
  getPricingListsList: typeof getPricingListsListSchema;
  getPricingListById: typeof getPricingListByIdSchema;
  updatePricingList: typeof updatePricingListSchema;
};

export type { PricingListCreateBody, PricingListQueryFilter, PricingListUpdateBody };

export default pricingListDTO;
