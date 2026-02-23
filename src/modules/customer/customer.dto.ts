import {
  basePaginationSchema,
  dateRangeSchema,
  latitudeSchema,
  longitudeSchema,
  phoneSchema,
  resourceIdSchema,
} from '@/shared/dto/filter.dto';
import { z } from 'zod';

const getCustomersListSchema = {
  query: basePaginationSchema.extend({
    name: z.string().trim().min(3).max(100).optional(),
    isActive: z.boolean().default(true),
    phone: phoneSchema.optional(),
    latitude: latitudeSchema.optional(),
    longitude: longitudeSchema.optional(),
    createdAt: dateRangeSchema.optional(),
  }),
};

const createCustomerSchema = {
  body: z.object({
    name: z.string().trim().min(3).max(100),
    phone: phoneSchema,
    isActive: z.boolean().optional(),
    latitude: latitudeSchema,
    longitude: longitudeSchema,
    address: z.string().trim().min(3).max(100),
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
    name: z.string().trim().min(3).max(100).optional(),
    phone: phoneSchema.optional(),
    isActive: z.boolean().optional(),
    latitude: latitudeSchema.optional(),
    longitude: longitudeSchema.optional(),
    address: z.string().trim().min(3).max(100).optional(),
  }),
};

const customerDTO = {
  createCustomer: createCustomerSchema,
  getCustomersList: getCustomersListSchema,
  updateCustomer: updateCustomerSchema,
  getCustomerById: getCustomerByIdSchema,
};

export default customerDTO;
