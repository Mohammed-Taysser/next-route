import prisma from '@/apps/prisma';

class AuthService {
  getUserById(id: bigint) {
    return prisma.user.findUnique({ where: { id } });
  }

  getUserByEmail(email: string) {
    return prisma.user.findUnique({ where: { email } });
  }
}

export default new AuthService();
