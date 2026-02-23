import { z } from 'zod';

import type {
  CreateOptions,
  DeleteOptions,
  GetByScopeOptions,
  PaginatedListOptions,
  UpdateOptions,
} from '@/shared/dto/list-options.dto';

export type ZoneDTO = typeof import('./zone.dto').default;

export type ZoneQueryFilter = z.infer<ZoneDTO['getZonesList']['query']>;
export type ZoneCreateBody = z.infer<ZoneDTO['createZone']['body']>;
export type ZoneUpdateBody = z.infer<ZoneDTO['updateZone']['body']>;

export type GetZoneListOptions = PaginatedListOptions<ZoneQueryFilter>;
export type GetZoneByIdOptions = GetByScopeOptions;
export type CreateZoneOptions = CreateOptions<ZoneCreateBody>;
export type UpdateZoneOptions = UpdateOptions<ZoneUpdateBody>;
export type DeleteZoneOptions = DeleteOptions;
