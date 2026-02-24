import { Router } from 'express';

import authenticateMiddleware from '@/shared/middleware/authenticate.middleware';
import validateRequest from '@/shared/middleware/validate-request.middleware';
import orderController from './order.controller';
import orderDTO from './order.dto';

const orderRoutes = Router();

// Make All Endpoints Private
orderRoutes.use(authenticateMiddleware);

orderRoutes
  .route('/')
  .get(validateRequest(orderDTO.getOrdersList), orderController.getOrders)
  .post(validateRequest(orderDTO.createOrder), orderController.createOrder);

orderRoutes
  .route('/basic')
  .get(validateRequest(orderDTO.getOrdersList), orderController.getOrdersList);

orderRoutes
  .route('/:orderId')
  .get(validateRequest(orderDTO.getOrderById), orderController.getOrderById)
  .patch(validateRequest(orderDTO.updateOrder), orderController.updateOrder)
  .delete(validateRequest(orderDTO.getOrderById), orderController.deleteOrder);

export default orderRoutes;
