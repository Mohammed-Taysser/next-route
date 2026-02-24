import prisma from '@/apps/prisma';
import type { BasicListItem } from '@/shared/dto/list-options.dto';
import { ApiError } from '@/shared/http/api-error.error';
import { errorCodes } from '@/shared/http/error-codes.constant';
import tokenService from '@/shared/services/token.service';
import userService from '@/shared/services/user.service';
import { StatusCodes } from 'http-status-codes';
import {
  DeleteOperatorOptions,
  GetOperatorListOptions,
  OperatorCreateBody,
  OperatorQueryFilter,
  UpdateOperatorOptions,
} from './operator.type';
import { operatorDetailProjection, operatorListProjection } from './operator.projection';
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

    return prisma
      .$transaction([
        prisma.operator.findMany({
          skip,
          take: limit,
          orderBy: { createdAt: 'desc' },
          where,
          select: operatorListProjection,
        }),
        prisma.operator.count({ where }),
      ])
      .then(
        ([operators, total]) =>
          [
            operators.map((operator) => ({
              id: operator.id,
              userId: operator.userId,
              name: operator.user.name,
              email: operator.user.email,
              phone: operator.user.phone,
              isActive: operator.user.isActive,
              createdAt: operator.createdAt,
            })),
            total,
          ] as const
      );
  }

  async getOperatorById(id: bigint) {
    return prisma.operator.findUnique({ where: { id }, select: operatorDetailProjection });
  }

  async getOperatorByIdOrThrow(id: bigint) {
    const operator = await this.getOperatorById(id);

    if (!operator) {
      throw new ApiError(errorCodes.operator.notFound, 'Operator not found', StatusCodes.NOT_FOUND);
    }

    return operator;
  }

  async createOperator(data: OperatorCreateBody) {
    await userService.validateCreateUserEmailUnique(data.email);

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
      select: operatorDetailProjection,
    });
  }

  async updateOperator(options: UpdateOperatorOptions) {
    const { id, data } = options;
    const operator = await this.getOperatorByIdOrThrow(id);

    if (data.email) {
      await userService.validateUpdateUserEmailUnique({
        email: data.email,
        userId: operator.userId,
      });
    }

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
      select: operatorDetailProjection,
    });
  }

  async deleteOperator(options: DeleteOperatorOptions) {
    const { id } = options;
    await this.getOperatorByIdOrThrow(id);

    return prisma.operator.delete({ where: { id }, select: operatorDetailProjection });
  }
}

export default new OperatorService();
