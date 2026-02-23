import {
  basePaginationSchema,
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

type CustomerQueryFilter = z.infer<CustomerDTO['getCustomersList']['query']>;
type CustomerCreateBody = z.infer<CustomerDTO['createCustomer']['body']>;
type CustomerUpdateBody = z.infer<CustomerDTO['updateCustomer']['body']>;

export type CustomerDTO = {
  createCustomer: typeof createCustomerSchema;
  getCustomersList: typeof getCustomersListSchema;
  updateCustomer: typeof updateCustomerSchema;
  getCustomerById: typeof getCustomerByIdSchema;
};
export type { CustomerCreateBody, CustomerQueryFilter, CustomerUpdateBody };

export default customerDTO;
