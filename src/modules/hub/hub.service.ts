import prisma from '@/apps/prisma';

class HubService {
  getHubById(id: bigint) {
    return prisma.hub.findUnique({
      where: { id },
    });
  }
}

export default new HubService();
