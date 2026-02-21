import prisma from '@/apps/prisma';

class StoreService {
  getStoreById(id: bigint) {
    return prisma.store.findUnique({ where: { id } });
  }
}

export default new StoreService();
