import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';

import { ApiError } from '@/shared/http/apiError.error';
import { errorCodes } from '@/shared/http/errorCodes.constant';
import responseService from '@/shared/services/response.service';
import { TypedAuthenticatedRequest } from '@/types/express';
import type { CustomerDTO } from './customer.dto';
import customerService from './customer.service';

async function getCustomers(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<CustomerDTO['getCustomersList']>;
  const query = request.parsedQuery;

  const { limit, page } = query;

  const [customers, total] = await customerService.getCustomerList({ page, limit, filters: query });

  responseService.paginated(response, {
    message: 'Customers fetched successfully',
    data: customers,
    metadata: {
      total: total,
      page: page,
      limit: limit,
    },
  });
}

async function getCustomersList(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<CustomerDTO['getCustomersList']>;

  const customers = await customerService.getCustomerBasicList(request.parsedQuery);

  responseService.success(response, {
    message: 'Customers fetched successfully',
    data: customers,
  });
}

async function getCustomerById(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<CustomerDTO['getCustomerById']>;

  const { parsedParams: params } = request;

  const customer = await customerService.getCustomerById(params.customerId);

  if (!customer) {
    throw new ApiError(errorCodes.customer.notFound, 'Customer not found', StatusCodes.NOT_FOUND);
  }

  responseService.success(response, {
    message: 'Customer fetched successfully',
    data: customer,
  });
}

async function createCustomer(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<CustomerDTO['createCustomer']>;

  const body = request.parsedBody;

  const customer = await customerService.createCustomer(body);

  responseService.success(response, {
    message: 'Customer created successfully',
    data: customer,
    statusCode: StatusCodes.CREATED,
  });
}

async function updateCustomer(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<CustomerDTO['updateCustomer']>;

  const { parsedBody: body, parsedParams: params } = request;

  const customer = await customerService.getCustomerById(params.customerId);

  if (!customer) {
    throw new ApiError(errorCodes.customer.notFound, 'Customer not found', StatusCodes.NOT_FOUND);
  }

  const updatedCustomer = await customerService.updateCustomer(params.customerId, body);

  responseService.success(response, {
    message: 'Customer updated successfully',
    data: updatedCustomer,
  });
}

async function deleteCustomer(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<CustomerDTO['getCustomerById']>;

  const { parsedParams: params } = request;

  const customer = await customerService.getCustomerById(params.customerId);

  if (!customer) {
    throw new ApiError(errorCodes.customer.notFound, 'Customer not found', StatusCodes.NOT_FOUND);
  }

  const deletedCustomer = await customerService.deleteCustomer(params.customerId);

  responseService.success(response, {
    message: 'Customer deleted successfully',
    data: deletedCustomer,
  });
}

const customerController = {
  getCustomers,
  getCustomersList,
  getCustomerById,
  createCustomer,
  updateCustomer,
  deleteCustomer,
};

export default customerController;
