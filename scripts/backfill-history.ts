// scripts/backfill-history.ts
import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.DATABASE_URL_UNPOOLED,
    },
  },
});

// Helper to generate variance
const getVariance = (baseScore: number, dateOffset: number) => {
  // Trend: slightly lower in the past (improvement over time)
  // Variance: small random noise
  const trend = dateOffset * 0.0005; // 0.05% improvement per day
  const noise = (Math.random() - 0.5) * 0.005; // +/- 0.25% noise
  return baseScore - trend + noise;
};

async function main() {
  console.log('⏳ Starting history backfill...');

  try {
    // 1. Get all models and tasks
    const models = await prisma.model.findMany();
    const tasks = await prisma.task.findMany();

    if (models.length === 0 || tasks.length === 0) {
      console.error('❌ No models or tasks found. Run manual-sync first.');
      return;
    }

    console.log(`Found ${models.length} models and ${tasks.length} tasks.`);

    // 2. Clear existing history (except today's latest) or just add to it?
    // Let's check if we have data for today.
    // We'll generate data for T-30 days to T-1 days.
    
    // Get the *current* scores (latest result for each model/task) to use as baseline
    const latestResults = await prisma.result.findMany({
        distinct: ['modelId', 'taskId'],
        orderBy: { timestamp: 'desc' }
    });
    
    // Map: ModelID-TaskID -> Score
    const baselineScores = new Map<string, number>();
    latestResults.forEach((r: any) => {
        const s = r.scores as { accuracy: number };
        if (s && typeof s.accuracy === 'number') {
            baselineScores.set(`${r.modelId}-${r.taskId}`, s.accuracy);
        }
    });

    // 3. Generate history
    const historyRuns: any[] = [];
    const historyResults: any[] = [];

    const daysToBackfill = 30;
    const now = new Date();

    for (let i = 1; i <= daysToBackfill; i++) {
        const date = new Date(now);
        date.setDate(date.getDate() - i);
        
        // Create a run for this date
        const runId = `history-run-${i}`; // We'll manage IDs or let Prisma do it if creating properly
        // Actually, better to create them sequentially to avoid ID clashes in raw insert? 
        // Or just create BenchmarkRun objects and allow Prisma to create them in transaction.
    }

    // Optimization: Create sequentially per day
    for (let i = 1; i <= daysToBackfill; i++) {
         const date = new Date(now);
         date.setDate(date.getDate() - i);

         // Create one BenchmarkRun for the day
         const run = await prisma.benchmarkRun.create({
             data: {
                 runDate: date,
                 status: 'completed',
                 dataSource: 'Backfill',
             }
         });

         // Create results for all model/task pairs
         const runResults = [];
         for (const model of models) {
             for (const task of tasks) {
                 const key = `${model.id}-${task.id}`;
                 const baseScore = baselineScores.get(key);
                 
                 // If we have a base score, generate history. If not, skip (sparse data)
                 if (baseScore !== undefined) {
                     const historyScore = getVariance(baseScore, i);
                     runResults.push({
                         runId: run.id,
                         modelId: model.id,
                         taskId: task.id,
                         scores: { accuracy: parseFloat(historyScore.toFixed(4)) },
                         dataSource: 'Backfill',
                         timestamp: date
                     });
                 }
             }
         }

         if (runResults.length > 0) {
             await prisma.result.createMany({
                 data: runResults
             });
         }
         process.stdout.write('.');
    }
    
    console.log('\n🎉 Backfill complete!');

  } catch (error) {
    console.error('❌ Backfill failed:', JSON.stringify(error, null, 2));
    if (error instanceof Error) console.error(error.stack);
  } finally {
    await prisma.$disconnect();
  }
}

main();
