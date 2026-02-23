import prisma from '@/apps/prisma';
import { StatusCodes } from 'http-status-codes';
import { ApiError } from '@/shared/http/apiError.error';
import { errorCodes } from '@/shared/http/errorCodes.constant';
import tokenService from '@/shared/services/token.service';
import { OperatorCreateBody, OperatorQueryFilter, OperatorUpdateBody } from './operator.dto';
import { buildOperatorFilters } from './operator.utils';

interface GetOperatorListOptions {
  page: number;
  limit: number;
  filters: OperatorQueryFilter;
}

class OperatorService {
  async getOperatorBasicList(filters: OperatorQueryFilter) {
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
      throw new ApiError(errorCodes.auth.operatorNotFound, 'Operator not found', StatusCodes.NOT_FOUND);
    }

    return operator;
  }

  async createOperator(data: OperatorCreateBody) {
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

  async updateOperator(id: bigint, data: OperatorUpdateBody) {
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

  async deleteOperator(id: bigint) {
    await this.getOperatorByIdOrThrow(id);

    return prisma.operator.delete({ where: { id } });
  }
}

export default new OperatorService();
