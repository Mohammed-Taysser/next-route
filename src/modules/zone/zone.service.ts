import prisma from '@/apps/prisma';

class ZoneService {
  getZoneById(id: bigint) {
    return prisma.zone.findUnique({ where: { id } });
  }
}

export default new ZoneService();
