import prisma from '@/apps/prisma';

class UserService {
  getUserById(id: bigint) {
    return prisma.user.findUnique({ where: { id } });
  }
}

export default new UserService();
