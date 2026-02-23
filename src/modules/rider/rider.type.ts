import { z } from 'zod';

import type {
  CreateOptions,
  DeleteOptions,
  GetByScopeOptions,
  PaginatedListOptions,
  UpdateOptions,
} from '@/shared/dto/list-options.dto';

export type RiderDTO = typeof import('./rider.dto').default;

export type RiderQueryFilter = z.infer<RiderDTO['getRidersList']['query']>;
export type RiderCreateBody = z.infer<RiderDTO['createRider']['body']>;
export type RiderUpdateBody = z.infer<RiderDTO['updateRider']['body']>;

export type RiderShiftQueryFilter = z.infer<RiderDTO['getRiderShiftsList']['query']>;
export type RiderShiftCreateBody = z.infer<RiderDTO['createRiderShift']['body']>;
export type RiderShiftUpdateBody = z.infer<RiderDTO['updateRiderShift']['body']>;

export type RiderShiftOvertimeQueryFilter = z.infer<
  RiderDTO['getRiderShiftOvertimesList']['query']
>;
export type RiderShiftOvertimeCreateBody = z.infer<RiderDTO['createRiderShiftOvertime']['body']>;
export type RiderShiftOvertimeUpdateBody = z.infer<RiderDTO['updateRiderShiftOvertime']['body']>;

export type RiderShiftBreakQueryFilter = z.infer<RiderDTO['getRiderShiftBreaksList']['query']>;
export type RiderShiftBreakCreateBody = z.infer<RiderDTO['createRiderShiftBreak']['body']>;
export type RiderShiftBreakUpdateBody = z.infer<RiderDTO['updateRiderShiftBreak']['body']>;

export type RiderScope = {
  riderId: bigint;
};

export type RiderShiftScope = RiderScope & {
  riderShiftId: bigint;
};

export type RiderShiftOvertimeScope = RiderShiftScope & {
  riderShiftOvertimeId: bigint;
};

export type RiderShiftBreakScope = RiderShiftScope & {
  riderShiftBreakId: bigint;
};

export type GetRiderListOptions = PaginatedListOptions<RiderQueryFilter>;
export type GetRiderShiftListOptions = PaginatedListOptions<RiderShiftQueryFilter, RiderScope>;
export type GetRiderShiftOvertimeListOptions = PaginatedListOptions<
  RiderShiftOvertimeQueryFilter,
  RiderShiftScope
>;
export type GetRiderShiftBreakListOptions = PaginatedListOptions<
  RiderShiftBreakQueryFilter,
  RiderShiftScope
>;

export type GetRiderByIdOptions = GetByScopeOptions;
export type CreateRiderOptions = CreateOptions<RiderCreateBody>;
export type UpdateRiderOptions = UpdateOptions<RiderUpdateBody>;
export type DeleteRiderOptions = DeleteOptions;

export type GetRiderShiftByIdOptions = GetByScopeOptions<RiderShiftScope>;
export type CreateRiderShiftOptions = CreateOptions<RiderShiftCreateBody, RiderScope>;
export type UpdateRiderShiftOptions = UpdateOptions<RiderShiftUpdateBody, RiderShiftScope>;
export type DeleteRiderShiftOptions = DeleteOptions<RiderShiftScope>;

export type GetRiderShiftOvertimeByIdOptions = GetByScopeOptions<RiderShiftOvertimeScope>;
export type CreateRiderShiftOvertimeOptions = CreateOptions<
  RiderShiftOvertimeCreateBody,
  RiderShiftScope
>;
export type UpdateRiderShiftOvertimeOptions = UpdateOptions<
  RiderShiftOvertimeUpdateBody,
  RiderShiftOvertimeScope
>;
export type DeleteRiderShiftOvertimeOptions = DeleteOptions<RiderShiftOvertimeScope>;

export type GetRiderShiftBreakByIdOptions = GetByScopeOptions<RiderShiftBreakScope>;
export type CreateRiderShiftBreakOptions = CreateOptions<
  RiderShiftBreakCreateBody,
  RiderShiftScope
>;
export type UpdateRiderShiftBreakOptions = UpdateOptions<
  RiderShiftBreakUpdateBody,
  RiderShiftBreakScope
>;
export type DeleteRiderShiftBreakOptions = DeleteOptions<RiderShiftBreakScope>;
