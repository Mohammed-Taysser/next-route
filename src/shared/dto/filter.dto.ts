import { z } from 'zod';

const basePaginationSchema = z.object({
  page: z.coerce.number().positive().positive().int().default(1),
  limit: z.coerce.number().positive().int().max(500).default(10),
});

const dateRangeSchema = z.object({
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
});

const resourceIdSchema = z.coerce.bigint().positive();

const latitudeSchema = z.number().min(-90).max(90);

const longitudeSchema = z.number().min(-180).max(180);

const phoneSchema = z.string().trim().min(5).max(100);

type BasePaginationSchema = z.infer<typeof basePaginationSchema>;
type DateRangeSchema = z.infer<typeof dateRangeSchema>;

type ResourceIdSchema = z.infer<typeof resourceIdSchema>;

type LatitudeSchema = z.infer<typeof latitudeSchema>;
type LongitudeSchema = z.infer<typeof longitudeSchema>;

type PhoneSchema = z.infer<typeof phoneSchema>;

export type {
  BasePaginationSchema,
  DateRangeSchema,
  ResourceIdSchema,
  LatitudeSchema,
  LongitudeSchema,
  PhoneSchema,
};
export {
  basePaginationSchema,
  dateRangeSchema,
  resourceIdSchema,
  latitudeSchema,
  longitudeSchema,
  phoneSchema,
};
