import { Router } from 'express';

import authenticateMiddleware from '@/shared/middleware/authenticate.middleware';
import validateRequest from '@/shared/middleware/validate-request.middleware';
import operatorController from './operator.controller';
import operatorDTO from './operator.dto';

const operatorRoutes = Router();

// Make All Endpoints Private
// operatorRoutes.use(authenticateMiddleware);

operatorRoutes
  .route('/')
  .get(validateRequest(operatorDTO.getOperatorsList), operatorController.getOperators)
  .post(validateRequest(operatorDTO.createOperator), operatorController.createOperator);

operatorRoutes
  .route('/:operatorId')
  .get(validateRequest(operatorDTO.getOperatorById), operatorController.getOperatorById)
  .patch(validateRequest(operatorDTO.updateOperator), operatorController.updateOperator)
  .delete(validateRequest(operatorDTO.getOperatorById), operatorController.deleteOperator);

operatorRoutes
  .route('/basic')
  .get(validateRequest(operatorDTO.getOperatorsList), operatorController.getOperatorsList);

export default operatorRoutes;
