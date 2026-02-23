import {
  basePaginationSchema,
  latitudeSchema,
  longitudeSchema,
  phoneSchema,
  resourceIdSchema,
} from '@/shared/dto/filter.dto';
import { z } from 'zod';

const getStoresListSchema = {
  query: basePaginationSchema.extend({
    name: z.string().trim().min(3).max(100).optional(),
    isActive: z.boolean().default(true),
    phone: phoneSchema.optional(),
    maxOrders: z.number().int().optional(),
    latitude: latitudeSchema.optional(),
    longitude: longitudeSchema.optional(),
    brandId: resourceIdSchema.optional(),
    hubId: resourceIdSchema.optional(),
    zoneId: resourceIdSchema.optional(),
  }),
};

const createStoreSchema = {
  body: z.object({
    name: z.string().trim().min(3).max(100),
    phone: phoneSchema,
    isActive: z.boolean().optional(),
    maxOrders: z.number().int(),
    latitude: latitudeSchema,
    longitude: longitudeSchema,
    address: z.string().trim().min(3).max(100),
    brandId: resourceIdSchema,
    hubId: resourceIdSchema,
    zoneId: resourceIdSchema,
  }),
};

const getStoreByIdSchema = {
  params: z.object({
    storeId: resourceIdSchema,
  }),
};

const updateStoreSchema = {
  params: getStoreByIdSchema.params,
  body: z.object({
    name: z.string().trim().min(3).max(100).optional(),
    phone: phoneSchema.optional(),
    isActive: z.boolean().optional(),
    maxOrders: z.number().int().optional(),
    latitude: latitudeSchema.optional(),
    longitude: longitudeSchema.optional(),
    address: z.string().trim().min(3).max(100).optional(),
    brandId: resourceIdSchema.optional(),
    hubId: resourceIdSchema.optional(),
    zoneId: resourceIdSchema.optional(),
  }),
};

const storeDTO = {
  createStore: createStoreSchema,
  getStoresList: getStoresListSchema,
  updateStore: updateStoreSchema,
  getStoreById: getStoreByIdSchema,
};

type StoreQueryFilter = z.infer<StoreDTO['getStoresList']['query']>;
type StoreCreateBody = z.infer<StoreDTO['createStore']['body']>;
type StoreUpdateBody = z.infer<StoreDTO['updateStore']['body']>;

export type StoreDTO = {
  createStore: typeof createStoreSchema;
  getStoresList: typeof getStoresListSchema;
  updateStore: typeof updateStoreSchema;
  getStoreById: typeof getStoreByIdSchema;
};
export type { StoreCreateBody, StoreQueryFilter, StoreUpdateBody };

export default storeDTO;
