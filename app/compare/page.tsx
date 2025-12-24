import { prisma } from '@/lib/prisma';
import CompareClient from '@/components/compare/CompareClient';

export const dynamic = 'force-dynamic';

export default async function ComparePage() {
  const [models, tasks, latestResults] = await Promise.all([
    prisma.model.findMany({
      where: { deprecated: false },
      orderBy: { name: 'asc' },
    }),
    prisma.task.findMany({
      where: { active: true },
      orderBy: { category: 'asc' },
    }),
    // Get latest result for each model/task pair
    prisma.result.findMany({
      orderBy: { timestamp: 'desc' },
      distinct: ['modelId', 'taskId'],
    }),
  ]);

  // Transform results for serialization
  const plainResults = latestResults.map(r => ({
    ...r,
    scores: r.scores as Record<string, number>,
  }));

  return (
    <CompareClient 
      models={models}
      tasks={tasks}
      results={plainResults}
    />
  );
}
