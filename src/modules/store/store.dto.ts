import {
  addressSchema,
  basePaginationSchema,
  dateRangeSchema,
  latitudeSchema,
  longitudeSchema,
  nameSchema,
  phoneSchema,
  queryBooleanSchema,
  resourceIdSchema,
} from '@/shared/dto/common.dto';
import { z } from 'zod';

const getStoresListSchema = {
  query: basePaginationSchema.extend({
    name: nameSchema.optional(),
    isActive: queryBooleanSchema.default(true),
    phone: phoneSchema.optional(),
    maxOrders: z.number().int().optional(),
    latitude: latitudeSchema.optional(),
    longitude: longitudeSchema.optional(),
    brandId: resourceIdSchema.optional(),
    hubId: resourceIdSchema.optional(),
    zoneId: resourceIdSchema.optional(),
    createdAt: dateRangeSchema.optional(),
  }),
};

const createStoreSchema = {
  body: z.object({
    name: nameSchema,
    phone: phoneSchema,
    isActive: z.boolean().optional(),
    maxOrders: z.number().int(),
    latitude: latitudeSchema,
    longitude: longitudeSchema,
    address: addressSchema,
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
    name: nameSchema.optional(),
    phone: phoneSchema.optional(),
    isActive: z.boolean().optional(),
    maxOrders: z.number().int().optional(),
    latitude: latitudeSchema.optional(),
    longitude: longitudeSchema.optional(),
    address: addressSchema.optional(),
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

export default storeDTO;
