import { basePaginationSchema, dateRangeSchema, resourceIdSchema } from '@/shared/dto/filter.dto';
import { z } from 'zod';

const getZonesListSchema = {
  query: basePaginationSchema.extend({
    name: z.string().trim().min(3).max(100).optional(),
    isActive: z.boolean().default(true),
    cityId: resourceIdSchema.optional(),
    createdAt: dateRangeSchema.optional(),
  }),
};

const createZoneSchema = {
  body: z.object({
    name: z.string().trim().min(3).max(100),
    isActive: z.boolean().optional(),
    cityId: resourceIdSchema,
  }),
};

const getZoneByIdSchema = {
  params: z.object({
    zoneId: resourceIdSchema,
  }),
};

const updateZoneSchema = {
  params: getZoneByIdSchema.params,
  body: z.object({
    name: z.string().trim().min(3).max(100).optional(),
    isActive: z.boolean().optional(),
    cityId: resourceIdSchema.optional(),
  }),
};

const zoneDTO = {
  createZone: createZoneSchema,
  getZonesList: getZonesListSchema,
  updateZone: updateZoneSchema,
  getZoneById: getZoneByIdSchema,
};

export default zoneDTO;
