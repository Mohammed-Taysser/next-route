import { Router } from 'express';

import authenticateMiddleware from '@/shared/middleware/authenticate.middleware';
import validateRequest from '@/shared/middleware/validate-request.middleware';
import invoiceController from './invoice.controller';
import invoiceDTO from './invoice.dto';

const invoiceRoutes = Router();

// Make All Endpoints Private
invoiceRoutes.use(authenticateMiddleware);

invoiceRoutes
  .route('/')
  .get(validateRequest(invoiceDTO.getInvoicesList), invoiceController.getInvoices)
  .post(validateRequest(invoiceDTO.createInvoice), invoiceController.createInvoice);

invoiceRoutes
  .route('/basic')
  .get(validateRequest(invoiceDTO.getInvoicesList), invoiceController.getInvoicesList);

invoiceRoutes
  .route('/:invoiceId')
  .get(validateRequest(invoiceDTO.getInvoiceById), invoiceController.getInvoiceById)
  .patch(validateRequest(invoiceDTO.updateInvoice), invoiceController.updateInvoice)
  .delete(validateRequest(invoiceDTO.getInvoiceById), invoiceController.deleteInvoice);

export default invoiceRoutes;
