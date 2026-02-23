import {
  basePaginationSchema,
  dateRangeSchema,
  latitudeSchema,
  longitudeSchema,
  resourceIdSchema,
} from '@/shared/dto/filter.dto';
import { zodUniqueArray } from '@/shared/utils/zod.utils';
import { z } from 'zod';

const getHubsListSchema = {
  query: basePaginationSchema.extend({
    name: z.string().trim().min(3).max(100).optional(),
    isActive: z.boolean().default(true),
    servedZoneIds: zodUniqueArray(resourceIdSchema, 'servedZoneIds values must be unique').optional(),
    latitude: latitudeSchema.optional(),
    longitude: longitudeSchema.optional(),
    createdAt: dateRangeSchema.optional(),
    zoneId: resourceIdSchema.optional(),
    hubManagerIds: zodUniqueArray(resourceIdSchema, 'hubManagerIds values must be unique').optional(),
  }),
};

const createHubSchema = {
  body: z.object({
    name: z.string().trim().min(5).max(100),
    radius: z.number(),
    servedZoneIds: zodUniqueArray(resourceIdSchema, 'servedZoneIds values must be unique').min(1),
    latitude: latitudeSchema,
    longitude: longitudeSchema,
    zoneId: resourceIdSchema,
    address: z.string().trim().min(5).max(200),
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
    name: z.string().trim().min(5).max(100).optional(),
    radius: z.number().optional(),
    servedZoneIds: zodUniqueArray(resourceIdSchema, 'servedZoneIds values must be unique').optional(),
    latitude: latitudeSchema.optional(),
    longitude: longitudeSchema.optional(),
    zoneId: resourceIdSchema.optional(),
    address: z.string().trim().min(5).max(200).optional(),
  }),
};

const hubDTO = {
  createHub: createHubSchema,
  getHubsList: getHubsListSchema,
  updateHub: updateHubSchema,
  getHubById: getHubByIdSchema,
};

type HubQueryFilter = z.infer<HubDTO['getHubsList']['query']>;
type HubCreateBody = z.infer<HubDTO['createHub']['body']>;
type HubUpdateBody = z.infer<HubDTO['updateHub']['body']>;

export type HubDTO = {
  createHub: typeof createHubSchema;
  getHubsList: typeof getHubsListSchema;
  updateHub: typeof updateHubSchema;
  getHubById: typeof getHubByIdSchema;
};
export type { HubCreateBody, HubQueryFilter, HubUpdateBody };

export default hubDTO;
