import {
  basePaginationSchema,
  dateRangeSchema,
  nameSchema,
  queryBooleanSchema,
  resourceIdArraySchema,
  resourceIdSchema,
} from '@/shared/dto/common.dto';
import { zodUniqueArrayBy } from '@/shared/utils/zod.utils';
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
    name: nameSchema.optional(),
    isActive: queryBooleanSchema.default(true),
    storeId: resourceIdSchema.optional(),
    pricingTemplateId: resourceIdSchema.optional(),
    zoneIds: resourceIdArraySchema('zoneIds').optional(),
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
    name: nameSchema,
    isActive: z.boolean().optional(),
    storeId: resourceIdSchema,
    pricingTemplateId: resourceIdSchema,
    zones: zonesListSchema,
  }),
};

const updatePricingListSchema = {
  params: getPricingListByIdSchema.params,
  body: z.object({
    name: nameSchema.optional(),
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
