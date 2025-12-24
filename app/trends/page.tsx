import { prisma } from '@/lib/prisma';
import TrendsClient from '@/components/trends/TrendsClient';

export const dynamic = 'force-dynamic';

export default async function TrendsPage() {
  const [models, tasks, historicalResults] = await Promise.all([
    prisma.model.findMany({
      where: { deprecated: false },
      orderBy: { name: 'asc' },
    }),
    prisma.task.findMany({
      where: { active: true },
      orderBy: { category: 'asc' },
    }),
    // Get last 30 days of results
    prisma.result.findMany({
      orderBy: { timestamp: 'asc' },
      where: {
         timestamp: {
             gte: new Date(new Date().setDate(new Date().getDate() - 30))
         }
      },
    }),
  ]);

  const plainResults = historicalResults.map(r => ({
    ...r,
    scores: r.scores as Record<string, number>,
  }));

  return (
    <TrendsClient 
      models={models}
      tasks={tasks}
      historicalResults={plainResults}
    />
  );
}
