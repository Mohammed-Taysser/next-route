import prisma from '@/apps/prisma';
import type { BasicListItem } from '@/shared/dto/list-options.dto';
import { ApiError } from '@/shared/http/apiError.error';
import { errorCodes } from '@/shared/http/errorCodes.constant';
import tokenService from '@/shared/services/token.service';
import userValidationService from '@/shared/services/userValidation.service';
import { StatusCodes } from 'http-status-codes';
import {
  DeleteOperatorOptions,
  GetOperatorListOptions,
  OperatorCreateBody,
  OperatorQueryFilter,
  UpdateOperatorOptions,
} from './operator.type';
import { buildOperatorFilters } from './operator.utils';

class OperatorService {
  async getOperatorBasicList(filters: OperatorQueryFilter): Promise<BasicListItem[]> {
    const where = buildOperatorFilters(filters);

    return prisma.operator
      .findMany({
        select: {
          id: true,
          user: {
            select: {
              id: true,
              name: true,
            },
          },
        },
        where,
      })
      .then((operators) =>
        operators.map((o) => ({
          id: o.id,
          name: o.user.name,
        }))
      );
  }

  async getOperatorList(options: GetOperatorListOptions) {
    const { page, limit, filters } = options;

    const skip = (page - 1) * limit;

    const where = buildOperatorFilters(filters);

    return prisma.$transaction([
      prisma.operator.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        where,
        include: {
          user: true,
        },
      }),
      prisma.operator.count({ where }),
    ]);
  }

  async getOperatorById(id: bigint) {
    return prisma.operator.findUnique({ where: { id } });
  }

  async getOperatorByIdOrThrow(id: bigint) {
    const operator = await this.getOperatorById(id);

    if (!operator) {
      throw new ApiError(errorCodes.operator.notFound, 'Operator not found', StatusCodes.NOT_FOUND);
    }

    return operator;
  }

  async createOperator(data: OperatorCreateBody) {
    await userValidationService.validateCreateUserEmailUnique(data.email);

    const hashedPassword = await tokenService.hash(data.password);

    return prisma.operator.create({
      data: {
        user: {
          create: {
            email: data.email,
            name: data.name,
            password: hashedPassword,
            role: data.role,
            phone: data.phone,
          },
        },
      },
    });
  }

  async updateOperator(options: UpdateOperatorOptions) {
    const { id, data } = options;
    await this.getOperatorByIdOrThrow(id);

    return prisma.operator.update({
      where: { id },
      data: {
        user: {
          update: {
            email: data.email,
            name: data.name,
            phone: data.phone,
          },
        },
      },
    });
  }

  async deleteOperator(options: DeleteOperatorOptions) {
    const { id } = options;
    await this.getOperatorByIdOrThrow(id);

    return prisma.operator.delete({ where: { id } });
  }
}

export default new OperatorService();
