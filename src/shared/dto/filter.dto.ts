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

type BasePaginationSchema = z.infer<typeof basePaginationSchema>;
type DateRangeSchema = z.infer<typeof dateRangeSchema>;

type ResourceIdSchema = z.infer<typeof resourceIdSchema>;

export type { BasePaginationSchema, DateRangeSchema, ResourceIdSchema };
export { basePaginationSchema, dateRangeSchema, resourceIdSchema };
