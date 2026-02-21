import prisma from '@/apps/prisma';

class BrandService {
  getBrandById(id: bigint) {
    return prisma.brand.findUnique({ where: { id } });
  }
}

export default new BrandService();
