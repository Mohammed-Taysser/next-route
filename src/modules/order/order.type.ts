import { z } from 'zod';

import type {
  CreateOptions,
  DeleteOptions,
  GetByScopeOptions,
  PaginatedListOptions,
  UpdateOptions,
} from '@/shared/dto/list-options.dto';

export type OrderDTO = typeof import('./order.dto').default;

export type OrderQueryFilter = z.infer<OrderDTO['getOrdersList']['query']>;
export type OrderCreateBody = z.infer<OrderDTO['createOrder']['body']>;
export type OrderUpdateBody = z.infer<OrderDTO['updateOrder']['body']>;

export type GetOrderListOptions = PaginatedListOptions<OrderQueryFilter>;
export type GetOrderByIdOptions = GetByScopeOptions;
export type CreateOrderOptions = CreateOptions<OrderCreateBody>;
export type UpdateOrderOptions = UpdateOptions<OrderUpdateBody>;
export type DeleteOrderOptions = DeleteOptions;
