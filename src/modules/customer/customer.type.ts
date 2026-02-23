import { z } from 'zod';

import type {
  CreateOptions,
  DeleteOptions,
  GetByScopeOptions,
  PaginatedListOptions,
  UpdateOptions,
} from '@/shared/dto/list-options.dto';

export type CustomerDTO = typeof import('./customer.dto').default;

export type CustomerQueryFilter = z.infer<CustomerDTO['getCustomersList']['query']>;
export type CustomerCreateBody = z.infer<CustomerDTO['createCustomer']['body']>;
export type CustomerUpdateBody = z.infer<CustomerDTO['updateCustomer']['body']>;

export type GetCustomerListOptions = PaginatedListOptions<CustomerQueryFilter>;
export type GetCustomerByIdOptions = GetByScopeOptions;
export type CreateCustomerOptions = CreateOptions<CustomerCreateBody>;
export type UpdateCustomerOptions = UpdateOptions<CustomerUpdateBody>;
export type DeleteCustomerOptions = DeleteOptions;
