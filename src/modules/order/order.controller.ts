import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';

import responseService from '@/shared/services/response.service';
import { TypedAuthenticatedRequest } from '@/types/express';
import type { OrderDTO } from './order.type';
import orderService from './order.service';

async function getOrders(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<OrderDTO['getOrdersList']>;
  const query = request.parsedQuery;

  const { limit, page } = query;

  const [orders, total] = await orderService.getOrderList({ page, limit, filters: query });

  responseService.paginated(response, {
    message: 'Orders fetched successfully',
    data: orders,
    metadata: {
      total: total,
      page: page,
      limit: limit,
    },
  });
}

async function getOrdersList(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<OrderDTO['getOrdersList']>;

  const orders = await orderService.getOrderBasicList(request.parsedQuery);

  responseService.success(response, {
    message: 'Orders fetched successfully',
    data: orders,
  });
}

async function getOrderById(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<OrderDTO['getOrderById']>;

  const { parsedParams: params } = request;

  const order = await orderService.getOrderByIdOrThrow(params.orderId);

  responseService.success(response, {
    message: 'Order fetched successfully',
    data: order,
  });
}

async function createOrder(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<OrderDTO['createOrder']>;

  const body = request.parsedBody;

  const order = await orderService.createOrder(body);

  responseService.success(response, {
    message: 'Order created successfully',
    data: order,
    statusCode: StatusCodes.CREATED,
  });
}

async function updateOrder(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<OrderDTO['updateOrder']>;

  const { parsedBody: body, parsedParams: params } = request;

  const updatedOrder = await orderService.updateOrder({ id: params.orderId, data: body });

  responseService.success(response, {
    message: 'Order updated successfully',
    data: updatedOrder,
  });
}

async function deleteOrder(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<OrderDTO['getOrderById']>;

  const { parsedParams: params } = request;

  const deletedOrder = await orderService.deleteOrder({ id: params.orderId });

  responseService.success(response, {
    message: 'Order deleted successfully',
    data: deletedOrder,
  });
}

const orderController = {
  getOrders,
  getOrdersList,
  getOrderById,
  createOrder,
  updateOrder,
  deleteOrder,
};

export default orderController;
