import { z } from 'zod';

import type {
  DeleteOptions,
  GetByScopeOptions,
  PaginatedListOptions,
} from '@/shared/dto/list-options.dto';

export type TripDTO = typeof import('./trip.dto').default;

export type TripQueryFilter = z.infer<TripDTO['getTripsList']['query']>;

export type GetTripListOptions = PaginatedListOptions<TripQueryFilter>;
export type GetTripByIdOptions = GetByScopeOptions;
export type DeleteTripOptions = DeleteOptions;
