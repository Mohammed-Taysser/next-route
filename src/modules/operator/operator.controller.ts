import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';

import responseService from '@/shared/services/response.service';
import { TypedAuthenticatedRequest } from '@/types/express';
import type { OperatorDTO } from './operator.type';
import operatorService from './operator.service';

async function getOperators(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<OperatorDTO['getOperatorsList']>;
  const query = request.parsedQuery;

  const { limit, page } = query;

  const [operators, total] = await operatorService.getOperatorList({ page, limit, filters: query });

  responseService.paginated(response, {
    message: 'Operators fetched successfully',
    data: operators,
    metadata: {
      total: total,
      page: page,
      limit: limit,
    },
  });
}

async function getOperatorsList(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<OperatorDTO['getOperatorsList']>;

  const operators = await operatorService.getOperatorBasicList(request.parsedQuery);

  responseService.success(response, {
    message: 'Operators fetched successfully',
    data: operators,
  });
}

async function getOperatorById(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<OperatorDTO['getOperatorById']>;

  const { parsedParams: params } = request;

  const operator = await operatorService.getOperatorByIdOrThrow(params.operatorId);

  responseService.success(response, {
    message: 'Operator fetched successfully',
    data: operator,
  });
}

async function createOperator(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<OperatorDTO['createOperator']>;

  const body = request.parsedBody;

  const operator = await operatorService.createOperator(body);

  responseService.success(response, {
    message: 'Operator created successfully',
    data: operator,
    statusCode: StatusCodes.CREATED,
  });
}

async function updateOperator(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<OperatorDTO['updateOperator']>;

  const { parsedBody: body, parsedParams: params } = request;

  const updatedOperator = await operatorService.updateOperator({
    id: params.operatorId,
    data: body,
  });

  responseService.success(response, {
    message: 'Operator updated successfully',
    data: updatedOperator,
  });
}

async function deleteOperator(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<OperatorDTO['getOperatorById']>;

  const { parsedParams: params } = request;

  const deletedOperator = await operatorService.deleteOperator({ id: params.operatorId });

  responseService.success(response, {
    message: 'Operator deleted successfully',
    data: deletedOperator,
  });
}

const operatorController = {
  getOperators,
  getOperatorsList,
  getOperatorById,
  createOperator,
  updateOperator,
  deleteOperator,
};

export default operatorController;
