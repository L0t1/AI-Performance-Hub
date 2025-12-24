import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

/**
 * GET /api/v1/models
 * Returns list of all models with optional filtering
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const provider = searchParams.get('provider');
    const active = searchParams.get('active');
    
    const where: any = {};
    
    if (provider) {
      where.provider = provider;
    }
    
    if (active !== null) {
      where.deprecated = active === 'true' ? false : true;
    }
    
    const models = await prisma.model.findMany({
      where,
      orderBy: {
        name: 'asc',
      },
      include: {
        _count: {
          select: { results: true },
        },
      },
    });
    
    return NextResponse.json({
      models: models.map((m: any) => ({
        id: m.id,
        name: m.name,
        version: m.version,
        provider: m.provider,
        releaseDate: m.releaseDate,
        deprecated: m.deprecated,
        resultCount: m._count.results,
      })),
      metadata: {
        total: models.length,
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error('Error fetching models:', error);
    return NextResponse.json(
      { error: 'Failed to fetch models' },
      { status: 500 }
    );
  }
}
