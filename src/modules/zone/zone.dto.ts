import {
  basePaginationSchema,
  dateRangeSchema,
  nameSchema,
  queryBooleanSchema,
  resourceIdSchema,
} from '@/shared/dto/common.dto';
import { z } from 'zod';

const getZonesListSchema = {
  query: basePaginationSchema.extend({
    name: nameSchema.optional(),
    isActive: queryBooleanSchema.default(true),
    cityId: resourceIdSchema.optional(),
    createdAt: dateRangeSchema.optional(),
  }),
};

const createZoneSchema = {
  body: z.object({
    name: nameSchema,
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
    name: nameSchema.optional(),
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
