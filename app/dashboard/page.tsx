import { prisma } from '@/lib/prisma';
import DashboardClient from '@/components/dashboard/DashboardClient';

// Refresh data every minute
export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  // Fetch real data from database
  const [models, tasks, results] = await Promise.all([
    prisma.model.findMany({
      where: { deprecated: false },
      orderBy: { name: 'asc' },
    }),
    prisma.task.findMany({
      where: { active: true },
      orderBy: { category: 'asc' },
    }),
    prisma.result.findMany({
      orderBy: { timestamp: 'desc' },
      take: 1000, // Limit to recent results
      include: {
        model: true,
        task: true,
      },
    }),
  ]);

  // Simplify results for client
  const plainResults = results.map(r => ({
    ...r,
    scores: r.scores as Record<string, number>, // Type assertion for JSON
  }));

  return (
    <DashboardClient 
      models={models}
      tasks={tasks}
      benchmarks={plainResults}
      trends={[]} // We'll implement trend fetching later or derived from benchmarks
    />
  );
}
