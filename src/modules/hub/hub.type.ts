import { z } from 'zod';

import type {
  CreateOptions,
  DeleteOptions,
  GetByScopeOptions,
  PaginatedListOptions,
  UpdateOptions,
} from '@/shared/dto/list-options.dto';

export type HubDTO = typeof import('./hub.dto').default;

export type HubQueryFilter = z.infer<HubDTO['getHubsList']['query']>;
export type HubCreateBody = z.infer<HubDTO['createHub']['body']>;
export type HubUpdateBody = z.infer<HubDTO['updateHub']['body']>;

export type GetHubListOptions = PaginatedListOptions<HubQueryFilter>;
export type GetHubByIdOptions = GetByScopeOptions;
export type CreateHubOptions = CreateOptions<HubCreateBody>;
export type UpdateHubOptions = UpdateOptions<HubUpdateBody>;
export type DeleteHubOptions = DeleteOptions;
