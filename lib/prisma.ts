import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

const prismaClientSingleton = () => {
  // In development, use the direct connection string to avoid pooler timeouts (P1001)
  const url = process.env.NODE_ENV === 'development' && process.env.DATABASE_URL_UNPOOLED
    ? process.env.DATABASE_URL_UNPOOLED
    : process.env.DATABASE_URL;

  return new PrismaClient({
    datasources: {
      db: {
        url,
      },
    },
    log: ['query', 'error', 'warn'],
  });
};

export const prisma = globalForPrisma.prisma ?? prismaClientSingleton()

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
