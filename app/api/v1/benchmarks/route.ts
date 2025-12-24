import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

/**
 * GET /api/v1/benchmarks
 * Returns benchmark results with filtering and pagination
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const modelId = searchParams.get('modelId');
    const taskId = searchParams.get('taskId');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    const limit = parseInt(searchParams.get('limit') || '100');
    const offset = parseInt(searchParams.get('offset') || '0');
    
    const where: any = {};
    
    if (modelId) {
      where.modelId = modelId;
    }
    
    if (taskId) {
      where.taskId = taskId;
    }
    
    if (startDate || endDate) {
      where.timestamp = {};
      if (startDate) {
        where.timestamp.gte = new Date(startDate);
      }
      if (endDate) {
        where.timestamp.lte = new Date(endDate);
      }
    }
    
    const [results, total] = await Promise.all([
      prisma.result.findMany({
        where,
        include: {
          model: {
            select: {
              id: true,
              name: true,
              version: true,
              provider: true,
            },
          },
          task: {
            select: {
              id: true,
              name: true,
              displayName: true,
              category: true,
            },
          },
          run: {
            select: {
              id: true,
              runDate: true,
              dataSource: true,
            },
          },
        },
        orderBy: {
          timestamp: 'desc',
        },
        take: limit,
        skip: offset,
      }),
      prisma.result.count({ where }),
    ]);
    
    return NextResponse.json({
      results: results.map((r: any) => ({
        id: r.id,
        model: r.model,
        task: r.task,
        scores: r.scores,
        timestamp: r.timestamp,
        dataSource: r.dataSource,
        run: r.run,
      })),
      metadata: {
        total,
        limit,
        offset,
        page: Math.floor(offset / limit) + 1,
        totalPages: Math.ceil(total / limit),
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error('Error fetching benchmarks:', error);
    return NextResponse.json(
      { error: 'Failed to fetch benchmarks' },
      { status: 500 }
    );
  }
}
