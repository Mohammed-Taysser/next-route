import { z } from 'zod';

import type {
  CreateOptions,
  DeleteOptions,
  GetByScopeOptions,
  PaginatedListOptions,
  UpdateOptions,
} from '@/shared/dto/list-options.dto';

export type RiderExceptionReasonDTO = typeof import('./rider-exception-reason.dto').default;

export type RiderExceptionReasonQueryFilter = z.infer<
  RiderExceptionReasonDTO['getRiderExceptionReasonsList']['query']
>;
export type RiderExceptionReasonCreateBody = z.infer<
  RiderExceptionReasonDTO['createRiderExceptionReason']['body']
>;
export type RiderExceptionReasonUpdateBody = z.infer<
  RiderExceptionReasonDTO['updateRiderExceptionReason']['body']
>;

export type GetRiderExceptionReasonListOptions =
  PaginatedListOptions<RiderExceptionReasonQueryFilter>;
export type GetRiderExceptionReasonByIdOptions = GetByScopeOptions;
export type CreateRiderExceptionReasonOptions = CreateOptions<RiderExceptionReasonCreateBody>;
export type UpdateRiderExceptionReasonOptions = UpdateOptions<RiderExceptionReasonUpdateBody>;
export type DeleteRiderExceptionReasonOptions = DeleteOptions;
