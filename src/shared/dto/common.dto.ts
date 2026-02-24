import { z } from 'zod';
import { zodUniqueArray } from '../utils/zod.utils';

const trimmedStringSchema = z.string().trim();

const nameSchema = trimmedStringSchema.min(3).max(100);

const addressSchema = trimmedStringSchema.min(3).max(200);

const descriptionSchema = trimmedStringSchema.min(3).max(1000);

const phoneSchema = trimmedStringSchema.min(5).max(100);

const monthSchema = z.coerce.number().int().min(1).max(12);

const yearSchema = z.coerce.number().int().min(1900).max(2100);

const dateRangeSchema = z
  .object({
    startDate: z.coerce.date().optional(),
    endDate: z.coerce.date().optional(),
  })
  .refine(
    (value) =>
      value.startDate === undefined ||
      value.endDate === undefined ||
      value.endDate >= value.startDate,
    {
      message: 'endDate must be greater than or equal to startDate',
      path: ['endDate'],
    }
  );

const basePaginationSchema = z.object({
  page: z.coerce.number().positive().int().default(1),
  limit: z.coerce.number().positive().int().max(500).default(10),
});

const resourceIdSchema = z.coerce.bigint().positive();

const emailSchema = z.email().max(100).trim();

const latitudeSchema = z.coerce.number().min(-90).max(90);

const longitudeSchema = z.coerce.number().min(-180).max(180);

const resourceIdArraySchema = (fieldName = 'ids') =>
  zodUniqueArray(resourceIdSchema, `${fieldName} values must be unique`);

const passwordSchema = z.string().trim().min(6).max(100);

const tokenSchema = z.string().trim().min(1).max(4096);

const queryBooleanSchema = z.preprocess((value) => {
  if (typeof value === 'string') {
    const lowered = value.trim().toLowerCase();
    if (lowered === 'true') {
      return true;
    }
    if (lowered === 'false') {
      return false;
    }
  }

  return value;
}, z.boolean());

export {
  trimmedStringSchema,
  nameSchema,
  addressSchema,
  descriptionSchema,
  phoneSchema,
  monthSchema,
  yearSchema,
  dateRangeSchema,
  basePaginationSchema,
  emailSchema,
  latitudeSchema,
  longitudeSchema,
  resourceIdArraySchema,
  resourceIdSchema,
  passwordSchema,
  tokenSchema,
  queryBooleanSchema,
};
