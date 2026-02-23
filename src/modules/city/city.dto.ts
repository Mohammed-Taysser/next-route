import { basePaginationSchema, dateRangeSchema, resourceIdSchema } from '@/shared/dto/filter.dto';
import { z } from 'zod';

const getCitiesListSchema = {
  query: basePaginationSchema.extend({
    name: z.string().trim().min(3).max(100).optional(),
    isActive: z.boolean().default(true),
    createdAt: dateRangeSchema.optional(),
  }),
};

const createCitySchema = {
  body: z.object({
    name: z.string().trim().min(3).max(100),
    isActive: z.boolean().optional(),
  }),
};

const getCityByIdSchema = {
  params: z.object({
    cityId: resourceIdSchema,
  }),
};

const updateCitySchema = {
  params: getCityByIdSchema.params,
  body: z.object({
    name: z.string().trim().min(3).max(100).optional(),
    isActive: z.boolean().optional(),
  }),
};

const cityDTO = {
  createCity: createCitySchema,
  getCitiesList: getCitiesListSchema,
  updateCity: updateCitySchema,
  getCityById: getCityByIdSchema,
};

export default cityDTO;
