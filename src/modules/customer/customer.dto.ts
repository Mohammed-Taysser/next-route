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

const getCustomersListSchema = {
  query: basePaginationSchema.extend({
    name: nameSchema.optional(),
    isActive: queryBooleanSchema.default(true),
    phone: phoneSchema.optional(),
    latitude: latitudeSchema.optional(),
    longitude: longitudeSchema.optional(),
    createdAt: dateRangeSchema.optional(),
  }),
};

const createCustomerSchema = {
  body: z.object({
    name: nameSchema,
    phone: phoneSchema,
    isActive: z.boolean().optional(),
    latitude: latitudeSchema,
    longitude: longitudeSchema,
    address: addressSchema,
  }),
};

const getCustomerByIdSchema = {
  params: z.object({
    customerId: resourceIdSchema,
  }),
};

const updateCustomerSchema = {
  params: getCustomerByIdSchema.params,
  body: z.object({
    name: nameSchema.optional(),
    phone: phoneSchema.optional(),
    isActive: z.boolean().optional(),
    latitude: latitudeSchema.optional(),
    longitude: longitudeSchema.optional(),
    address: addressSchema.optional(),
  }),
};

const customerDTO = {
  createCustomer: createCustomerSchema,
  getCustomersList: getCustomersListSchema,
  updateCustomer: updateCustomerSchema,
  getCustomerById: getCustomerByIdSchema,
};

export default customerDTO;
