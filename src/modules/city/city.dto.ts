import {
  basePaginationSchema,
  dateRangeSchema,
  nameSchema,
  queryBooleanSchema,
  resourceIdSchema,
} from '@/shared/dto/common.dto';
import { z } from 'zod';

const getCitiesListSchema = {
  query: basePaginationSchema.extend({
    name: nameSchema.optional(),
    isActive: queryBooleanSchema.default(true),
    createdAt: dateRangeSchema.optional(),
  }),
};

const createCitySchema = {
  body: z.object({
    name: nameSchema,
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
    name: nameSchema.optional(),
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
