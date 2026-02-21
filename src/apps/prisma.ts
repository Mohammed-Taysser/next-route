import { PrismaClient } from '@prisma';
import { PrismaPg } from '@prisma/adapter-pg';
import { env } from './env';

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: env.database.url }),
});

export default prisma;
