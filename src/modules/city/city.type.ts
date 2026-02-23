import { z } from 'zod';

import type {
  CreateOptions,
  DeleteOptions,
  GetByScopeOptions,
  PaginatedListOptions,
  UpdateOptions,
} from '@/shared/dto/list-options.dto';

export type CityDTO = typeof import('./city.dto').default;

export type CityQueryFilter = z.infer<CityDTO['getCitiesList']['query']>;
export type CityCreateBody = z.infer<CityDTO['createCity']['body']>;
export type CityUpdateBody = z.infer<CityDTO['updateCity']['body']>;

export type GetCityListOptions = PaginatedListOptions<CityQueryFilter>;
export type GetCityByIdOptions = GetByScopeOptions;
export type CreateCityOptions = CreateOptions<CityCreateBody>;
export type UpdateCityOptions = UpdateOptions<CityUpdateBody>;
export type DeleteCityOptions = DeleteOptions;
