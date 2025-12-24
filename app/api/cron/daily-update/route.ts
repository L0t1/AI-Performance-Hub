import { NextResponse } from 'next/server';
import { fetchLeaderboard } from '@/lib/huggingface/client';
import { syncHFDataToDatabase } from '@/lib/huggingface/transformer';

export const dynamic = 'force-dynamic';
export const maxDuration = 60; // 60 seconds timeout

/**
 * GET /api/cron/daily-update
 * Daily cron job to fetch and sync Hugging Face data
 * Configure in vercel.json for scheduled execution
 */
export async function GET(request: Request) {
  try {
    // Verify authorization (Vercel Cron sends a specific header)
    const authHeader = request.headers.get('authorization');
    const cronSecret = process.env.CRON_SECRET;
    
    if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }
    
    console.log('🔄 Starting daily benchmark update...');
    
    // Fetch latest data from Hugging Face
    const hfModels = await fetchLeaderboard();
    
    if (hfModels.length === 0) {
      console.log('⚠️  No data from Hugging Face, skipping sync');
      return NextResponse.json({
        success: false,
        message: 'No data available from Hugging Face',
        timestamp: new Date().toISOString(),
      });
    }
    
    // Sync to database
    const results = await syncHFDataToDatabase(hfModels);
    
    const successful = results.filter(r => r.success).length;
    const failed = results.filter(r => !r.success).length;
    
    console.log(`✅ Daily update complete: ${successful} successful, ${failed} failed`);
    
    return NextResponse.json({
      success: true,
      message: 'Daily update completed',
      stats: {
        total: results.length,
        successful,
        failed,
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('❌ Error in daily update:', error);
    return NextResponse.json(
      {
        success: false,
        error: String(error),
        timestamp: new Date().toISOString(),
      },
      { status: 500 }
    );
  }
}
