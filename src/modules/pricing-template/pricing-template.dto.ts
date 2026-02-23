import { basePaginationSchema, dateRangeSchema, resourceIdSchema } from '@/shared/dto/filter.dto';
import { z } from 'zod';

const pricingTemplateZoneSchema = z.object({
  zoneId: resourceIdSchema,
  price: z.number().min(0),
});

const zonesListSchema = z
  .array(pricingTemplateZoneSchema)
  .min(1)
  .refine((zones) => new Set(zones.map((zone) => zone.zoneId.toString())).size === zones.length, {
    message: 'zones.zoneId values must be unique',
  });

const getPricingTemplatesListSchema = {
  query: basePaginationSchema.extend({
    name: z.string().trim().min(3).max(100).optional(),
    isActive: z.boolean().optional(),
    hubId: resourceIdSchema.optional(),
    createdAt: dateRangeSchema.optional(),
  }),
};

const getPricingTemplateByIdSchema = {
  params: z.object({
    pricingTemplateId: resourceIdSchema,
  }),
};

const createPricingTemplateSchema = {
  body: z.object({
    name: z.string().trim().min(3).max(100),
    isActive: z.boolean().optional(),
    hubId: resourceIdSchema,
    zones: zonesListSchema,
  }),
};

const updatePricingTemplateSchema = {
  params: getPricingTemplateByIdSchema.params,
  body: z.object({
    name: z.string().trim().min(3).max(100).optional(),
    isActive: z.boolean().optional(),
    hubId: resourceIdSchema.optional(),
    zones: zonesListSchema.optional(),
  }),
};

const pricingTemplateDTO = {
  createPricingTemplate: createPricingTemplateSchema,
  getPricingTemplatesList: getPricingTemplatesListSchema,
  getPricingTemplateById: getPricingTemplateByIdSchema,
  updatePricingTemplate: updatePricingTemplateSchema,
};

type PricingTemplateQueryFilter = z.infer<PricingTemplateDTO['getPricingTemplatesList']['query']>;
type PricingTemplateCreateBody = z.infer<PricingTemplateDTO['createPricingTemplate']['body']>;
type PricingTemplateUpdateBody = z.infer<PricingTemplateDTO['updatePricingTemplate']['body']>;

export type PricingTemplateDTO = {
  createPricingTemplate: typeof createPricingTemplateSchema;
  getPricingTemplatesList: typeof getPricingTemplatesListSchema;
  getPricingTemplateById: typeof getPricingTemplateByIdSchema;
  updatePricingTemplate: typeof updatePricingTemplateSchema;
};

export type { PricingTemplateCreateBody, PricingTemplateQueryFilter, PricingTemplateUpdateBody };

export default pricingTemplateDTO;
