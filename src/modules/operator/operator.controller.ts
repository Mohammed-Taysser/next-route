import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';

import { ApiError } from '@/shared/http/apiError.error';
import { errorCodes } from '@/shared/http/errorCodes.constant';
import responseService from '@/shared/services/response.service';
import { TypedAuthenticatedRequest } from '@/types/express';
import type { OperatorDTO } from './operator.dto';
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

  const operator = await operatorService.getOperatorById(params.operatorId);

  if (!operator) {
    throw new ApiError(
      errorCodes.auth.operatorNotFound,
      'Operator not found',
      StatusCodes.NOT_FOUND
    );
  }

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

  const operator = await operatorService.getOperatorById(params.operatorId);

  if (!operator) {
    throw new ApiError(
      errorCodes.auth.operatorNotFound,
      'Operator not found',
      StatusCodes.NOT_FOUND
    );
  }

  const updatedOperator = await operatorService.updateOperator(params.operatorId, body);

  responseService.success(response, {
    message: 'Operator updated successfully',
    data: updatedOperator,
  });
}

async function deleteOperator(req: Request, response: Response) {
  const request = req as TypedAuthenticatedRequest<OperatorDTO['getOperatorById']>;

  const { parsedParams: params } = request;

  const operator = await operatorService.getOperatorById(params.operatorId);

  if (!operator) {
    throw new ApiError(
      errorCodes.auth.operatorNotFound,
      'Operator not found',
      StatusCodes.NOT_FOUND
    );
  }

  const deletedOperator = await operatorService.deleteOperator(params.operatorId);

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
