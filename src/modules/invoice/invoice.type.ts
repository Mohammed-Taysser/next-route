import { z } from 'zod';

import type {
  CreateOptions,
  DeleteOptions,
  GetByScopeOptions,
  PaginatedListOptions,
  UpdateOptions,
} from '@/shared/dto/list-options.dto';

export type InvoiceDTO = typeof import('./invoice.dto').default;

export type InvoiceQueryFilter = z.infer<InvoiceDTO['getInvoicesList']['query']>;
export type InvoiceCreateBody = z.infer<InvoiceDTO['createInvoice']['body']>;
export type InvoiceUpdateBody = z.infer<InvoiceDTO['updateInvoice']['body']>;

export type GetInvoiceListOptions = PaginatedListOptions<InvoiceQueryFilter>;
export type GetInvoiceByIdOptions = GetByScopeOptions;
export type CreateInvoiceOptions = CreateOptions<InvoiceCreateBody>;
export type UpdateInvoiceOptions = UpdateOptions<InvoiceUpdateBody>;
export type DeleteInvoiceOptions = DeleteOptions;
