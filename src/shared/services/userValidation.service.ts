import prisma from '@/apps/prisma';
import { ApiError } from '@/shared/http/apiError.error';
import { errorCodes } from '@/shared/http/errorCodes.constant';
import { StatusCodes } from 'http-status-codes';

class UserValidationService {
  async validateCreateUserEmailUnique(email: string) {
    const existingUser = await prisma.user.findUnique({
      where: { email },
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
}

export default new UserValidationService();
