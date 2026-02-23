import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';

import { ApiError } from '@/shared/http/apiError.error';
import { errorCodes } from '@/shared/http/errorCodes.constant';
import responseService from '@/shared/services/response.service';
import { TypedAuthenticatedRequest } from '@/types/express';
import type { InvoiceDTO } from './invoice.dto';
import invoiceService from './invoice.service';

async function getInvoices(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<InvoiceDTO['getInvoicesList']>;
  const query = request.parsedQuery;

  const { limit, page } = query;

  const [invoices, total] = await invoiceService.getInvoiceList({ page, limit, filters: query });

  responseService.paginated(response, {
    message: 'Invoices fetched successfully',
    data: invoices,
    metadata: {
      total: total,
      page: page,
      limit: limit,
    },
  });
}

async function getInvoicesList(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<InvoiceDTO['getInvoicesList']>;

  const invoices = await invoiceService.getInvoiceBasicList(request.parsedQuery);

  responseService.success(response, {
    message: 'Invoices fetched successfully',
    data: invoices,
  });
}

async function getInvoiceById(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<InvoiceDTO['getInvoiceById']>;

  const { parsedParams: params } = request;

  const invoice = await invoiceService.getInvoiceById(params.invoiceId);

  if (!invoice) {
    throw new ApiError(errorCodes.invoice.notFound, 'Invoice not found', StatusCodes.NOT_FOUND);
  }

  responseService.success(response, {
    message: 'Invoice fetched successfully',
    data: invoice,
  });
}

async function createInvoice(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<InvoiceDTO['createInvoice']>;

  const body = request.parsedBody;

  const invoice = await invoiceService.createInvoice(body);

  responseService.success(response, {
    message: 'Invoice created successfully',
    data: invoice,
    statusCode: StatusCodes.CREATED,
  });
}

async function updateInvoice(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<InvoiceDTO['updateInvoice']>;

  const { parsedBody: body, parsedParams: params } = request;

  const invoice = await invoiceService.getInvoiceById(params.invoiceId);

  if (!invoice) {
    throw new ApiError(errorCodes.invoice.notFound, 'Invoice not found', StatusCodes.NOT_FOUND);
  }

  const updatedInvoice = await invoiceService.updateInvoice(params.invoiceId, body);

  responseService.success(response, {
    message: 'Invoice updated successfully',
    data: updatedInvoice,
  });
}

async function deleteInvoice(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<InvoiceDTO['getInvoiceById']>;

  const { parsedParams: params } = request;

  const invoice = await invoiceService.getInvoiceById(params.invoiceId);

  if (!invoice) {
    throw new ApiError(errorCodes.invoice.notFound, 'Invoice not found', StatusCodes.NOT_FOUND);
  }

  const deletedInvoice = await invoiceService.deleteInvoice(params.invoiceId);

  responseService.success(response, {
    message: 'Invoice deleted successfully',
    data: deletedInvoice,
  });
}

const invoiceController = {
  getInvoices,
  getInvoicesList,
  getInvoiceById,
  createInvoice,
  updateInvoice,
  deleteInvoice,
};

export default invoiceController;
