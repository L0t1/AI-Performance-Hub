// scripts/reset-dataset.ts
import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL,
    },
  },
});

async function main() {
  console.log('🗑️ Wiping database...');
  
  // Delete in order of dependencies (child first)
  const results = await prisma.result.deleteMany();
  console.log(`Deleted ${results.count} Results`);
  
  const runs = await prisma.benchmarkRun.deleteMany();
  console.log(`Deleted ${runs.count} BenchmarkRuns`);
  
  const models = await prisma.model.deleteMany();
  console.log(`Deleted ${models.count} Models`);
  
  const tasks = await prisma.task.deleteMany();
  console.log(`Deleted ${tasks.count} Tasks`);
  
  console.log('✨ Clean slate!');
}

main()
  .catch(e => console.error(e))
  .finally(() => prisma.$disconnect());
