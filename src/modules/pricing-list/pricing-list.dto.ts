import { basePaginationSchema, dateRangeSchema, resourceIdSchema } from '@/shared/dto/filter.dto';
import { zodUniqueArray, zodUniqueArrayBy } from '@/shared/utils/zod.utils';
import { z } from 'zod';

const pricingListZoneSchema = z.object({
  zoneId: resourceIdSchema,
  price: z.number().min(0),
});

const zonesListSchema = zodUniqueArrayBy(
  pricingListZoneSchema,
  (zone) => zone.zoneId,
  'zones.zoneId values must be unique'
).min(1);

const getPricingListsListSchema = {
  query: basePaginationSchema.extend({
    name: z.string().trim().min(3).max(100).optional(),
    isActive: z.boolean().default(true),
    storeId: resourceIdSchema.optional(),
    pricingTemplateId: resourceIdSchema.optional(),
    zoneIds: zodUniqueArray(resourceIdSchema, 'zoneIds values must be unique').optional(),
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

export default pricingListDTO;
