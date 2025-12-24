import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

/**
 * GET /api/v1/trends
 * Returns aggregated time-series data for charting
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const modelIds = searchParams.getAll('modelIds[]');
    const taskId = searchParams.get('taskId');
    const interval = searchParams.get('interval') || 'daily';
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    
    if (!taskId) {
      return NextResponse.json(
        { error: 'taskId is required' },
        { status: 400 }
      );
    }
    
    const where: any = {
      taskId,
    };
    
    if (modelIds.length > 0) {
      where.modelId = { in: modelIds };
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
    
    const results = await prisma.result.findMany({
      where,
      include: {
        model: {
          select: {
            id: true,
           name: true,
            version: true,
          },
        },
      },
      orderBy: {
        timestamp: 'asc',
      },
    });
    
    // Group by model and aggregate by interval
    const trendsByModel: Record<string, any[]> = {};
    
    for (const result of results) {
      const modelKey = result.model.id;
      
      if (!trendsByModel[modelKey]) {
        trendsByModel[modelKey] = [];
      }
      
      // Extract accuracy score
      const scores = result.scores as any;
      const accuracy = scores.accuracy || 0;
      
      trendsByModel[modelKey].push({
        date: result.timestamp.toISOString().split('T')[0],
        score: accuracy,
        timestamp: result.timestamp.toISOString(),
      });
    }
    
    // Format response
    const trends = Object.entries(trendsByModel).map(([modelId, data]) => {
      const model = results.find((r: any) => r.model.id === modelId)?.model;
      return {
        modelId,
        modelName: model?.name || '',
        modelVersion: model?.version || '',
        data,
      };
    });
    
    return NextResponse.json({
      trends,
      metadata: {
        taskId,
        interval,
        dataPoints: results.length,
        models: trends.length,
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error('Error fetching trends:', error);
    return NextResponse.json(
      { error: 'Failed to fetch trends' },
      { status: 500 }
    );
  }
}
