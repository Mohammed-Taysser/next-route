import { basePaginationSchema, resourceIdSchema } from '@/shared/dto/filter.dto';
import { z } from 'zod';

const getZonesListSchema = {
  query: basePaginationSchema.extend({
    name: z.string().trim().min(3).max(100).optional(),
    isActive: z.boolean().default(true),
    cityId: resourceIdSchema.optional(),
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

type ZoneQueryFilter = z.infer<ZoneDTO['getZonesList']['query']>;
type ZoneCreateBody = z.infer<ZoneDTO['createZone']['body']>;
type ZoneUpdateBody = z.infer<ZoneDTO['updateZone']['body']>;

export type ZoneDTO = {
  createZone: typeof createZoneSchema;
  getZonesList: typeof getZonesListSchema;
  updateZone: typeof updateZoneSchema;
  getZoneById: typeof getZoneByIdSchema;
};
export type { ZoneCreateBody, ZoneQueryFilter, ZoneUpdateBody };

export default zoneDTO;
