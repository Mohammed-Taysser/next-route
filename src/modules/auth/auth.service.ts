import prisma from '@/apps/prisma';
import { StatusCodes } from 'http-status-codes';
import { ApiError } from '@/shared/http/apiError.error';
import { errorCodes } from '@/shared/http/errorCodes.constant';

class AuthService {
  getUserById(id: bigint) {
    return prisma.user.findUnique({ where: { id } });
  }

  async getUserByIdOrThrow(id: bigint) {
    const user = await this.getUserById(id);

    if (!user) {
      throw new ApiError(errorCodes.auth.userNotFound, 'User not found', StatusCodes.NOT_FOUND);
    }

    return user;
  }

  getUserByEmail(email: string) {
    return prisma.user.findUnique({ where: { email } });
  }
}

export default new AuthService();
