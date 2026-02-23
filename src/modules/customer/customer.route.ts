import { Router } from 'express';

import authenticateMiddleware from '@/shared/middleware/authenticate.middleware';
import validateRequest from '@/shared/middleware/validate-request.middleware';
import customerController from './customer.controller';
import customerDTO from './customer.dto';

const customerRoutes = Router();

// Make All Endpoints Private
customerRoutes.use(authenticateMiddleware);

customerRoutes
  .route('/')
  .get(validateRequest(customerDTO.getCustomersList), customerController.getCustomers)
  .post(validateRequest(customerDTO.createCustomer), customerController.createCustomer);

customerRoutes
  .route('/:customerId')
  .get(validateRequest(customerDTO.getCustomerById), customerController.getCustomerById)
  .patch(validateRequest(customerDTO.updateCustomer), customerController.updateCustomer)
  .delete(validateRequest(customerDTO.getCustomerById), customerController.deleteCustomer);

customerRoutes
  .route('/basic')
  .get(validateRequest(customerDTO.getCustomersList), customerController.getCustomersList);

export default customerRoutes;
