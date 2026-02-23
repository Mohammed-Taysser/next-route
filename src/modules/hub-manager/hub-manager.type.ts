import { z } from 'zod';

import type {
  CreateOptions,
  DeleteOptions,
  GetByScopeOptions,
  PaginatedListOptions,
  UpdateOptions,
} from '@/shared/dto/list-options.dto';

export type HubManagerDTO = typeof import('./hub-manager.dto').default;

export type HubManagerQueryFilter = z.infer<HubManagerDTO['getHubManagersList']['query']>;
export type HubManagerCreateBody = z.infer<HubManagerDTO['createHubManager']['body']>;
export type HubManagerUpdateBody = z.infer<HubManagerDTO['updateHubManager']['body']>;

export type GetHubManagerListOptions = PaginatedListOptions<HubManagerQueryFilter>;
export type GetHubManagerByIdOptions = GetByScopeOptions;
export type CreateHubManagerOptions = CreateOptions<HubManagerCreateBody>;
export type UpdateHubManagerOptions = UpdateOptions<HubManagerUpdateBody>;
export type DeleteHubManagerOptions = DeleteOptions;
