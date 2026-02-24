import prisma from '@/apps/prisma';
import { ApiError } from '@/shared/http/api-error.error';
import { errorCodes } from '@/shared/http/error-codes.constant';
import { StatusCodes } from 'http-status-codes';

class UserService {
  getUserById(id: bigint) {
    return prisma.user.findUnique({ where: { id } });
  }

  getUserByEmail(email: string) {
    return prisma.user.findFirst({
      where: {
        email: {
          equals: email,
          mode: 'insensitive',
        },
      },
    });
  }

  async validateCreateUserEmailUnique(email: string) {
    const existingUser = await prisma.user.findFirst({
      where: {
        email: {
          equals: email,
          mode: 'insensitive',
        },
      },
      select: { id: true },
    });

    if (existingUser) {
      throw new ApiError(
        errorCodes.user.emailAlreadyExists,
        `Email already in use: ${email}`,
        StatusCodes.BAD_REQUEST
      );
    }

    return true;
  }

  async validateUpdateUserEmailUnique(options: { email: string; userId: bigint }) {
    const { email, userId } = options;

    const existingUser = await prisma.user.findFirst({
      where: {
        email: {
          equals: email,
          mode: 'insensitive',
        },
      },
      select: { id: true },
    });

    if (existingUser && existingUser.id !== userId) {
      throw new ApiError(
        errorCodes.user.emailAlreadyExists,
        `Email already in use: ${email}`,
        StatusCodes.BAD_REQUEST
      );
    }

    return true;
  }
}

export default new UserService();
