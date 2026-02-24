import {
  addressSchema,
  basePaginationSchema,
  dateRangeSchema,
  latitudeSchema,
  longitudeSchema,
  nameSchema,
  queryBooleanSchema,
  resourceIdArraySchema,
  resourceIdSchema,
} from '@/shared/dto/common.dto';
import { z } from 'zod';

const getHubsListSchema = {
  query: basePaginationSchema.extend({
    name: nameSchema.optional(),
    isActive: queryBooleanSchema.default(true),
    servedZoneIds: resourceIdArraySchema('servedZoneIds').optional(),
    latitude: latitudeSchema.optional(),
    longitude: longitudeSchema.optional(),
    createdAt: dateRangeSchema.optional(),
    zoneId: resourceIdSchema.optional(),
    hubManagerIds: resourceIdArraySchema('hubManagerIds').optional(),
  }),
};

const createHubSchema = {
  body: z.object({
    name: nameSchema.min(5),
    radius: z.number(),
    servedZoneIds: resourceIdArraySchema('servedZoneIds').min(1),
    latitude: latitudeSchema,
    longitude: longitudeSchema,
    zoneId: resourceIdSchema,
    address: addressSchema.min(5),
  }),
};

const getHubByIdSchema = {
  params: z.object({
    hubId: resourceIdSchema,
  }),
};

const updateHubSchema = {
  params: getHubByIdSchema.params,
  body: z.object({
    name: nameSchema.min(5).optional(),
    radius: z.number().optional(),
    servedZoneIds: resourceIdArraySchema('servedZoneIds').optional(),
    latitude: latitudeSchema.optional(),
    longitude: longitudeSchema.optional(),
    zoneId: resourceIdSchema.optional(),
    address: addressSchema.min(5).optional(),
  }),
};

const hubDTO = {
  createHub: createHubSchema,
  getHubsList: getHubsListSchema,
  updateHub: updateHubSchema,
  getHubById: getHubByIdSchema,
};

export default hubDTO;
