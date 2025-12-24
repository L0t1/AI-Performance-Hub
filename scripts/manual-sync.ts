// scripts/manual-sync.ts
import { fetchLeaderboard } from '../lib/huggingface/client';
import { syncHFDataToDatabase } from '../lib/huggingface/transformer';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🚀 Starting manual Hugging Face sync...');
  
  try {
    // 1. Fetch from HF
    console.log('📡 Fetching leaderboard data...');
    const hfData = await fetchLeaderboard();
    console.log(`✅ Fetched ${hfData.length} models from API`);

    // 2. Sync to DB
    if (hfData.length > 0) {
      console.log('💾 Syncing to database...');
      const results = await syncHFDataToDatabase(hfData);
      const successCount = results.filter(r => r.success).length;
      console.log(`🎉 Successfully synced ${successCount} models!`);
    } else {
      console.log('⚠️ No data returned from HF API');
    }

  } catch (error) {
    console.error('❌ Sync failed:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
