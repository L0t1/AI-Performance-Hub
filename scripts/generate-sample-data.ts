import { PrismaClient } from '@prisma/client';
import { subDays } from 'date-fns';

const prisma = new PrismaClient();

/**
 * Generate realistic benchmark scores based on model tier and task difficulty
 */
function generateScore(modelTier: 'top' | 'mid' | 'base', taskDifficulty: 'easy' | 'medium' | 'hard'): number {
  const baselines = {
    top: { easy: 0.92, medium: 0.85, hard: 0.72 },
    mid: { easy: 0.85, medium: 0.75, hard: 0.58 },
    base: { easy: 0.75, medium: 0.62, hard: 0.42 },
  };

  const base = baselines[modelTier][taskDifficulty];
  // Add some randomnessvariance (±3%)
  const variance = (Math.random() - 0.5) * 0.06;
  return Math.min(1.0, Math.max(0.0, base + variance));
}

/**
 * Classify models by tier for scoring
 */
function getModelTier(modelName: string): 'top' | 'mid' | 'base' {
  const topModels = ['GPT-4', 'GPT-4 Turbo', 'Claude 3 Opus', 'Claude 3.5 Sonnet', 'Gemini 1.5 Pro'];
  const midModels = ['Llama 3.1', 'Mistral'];
  
  if (topModels.some(m => modelName.includes(m))) return 'top';
  if (midModels.some(m => modelName.includes(m))) return 'mid';
  return 'base';
}

/**
 * Classify tasks by difficulty
 */
function getTaskDifficulty(taskName: string): 'easy' | 'medium' | 'hard' {
  const hardTasks = ['MATH', 'HumanEval', 'MMLU'];
  const mediumTasks = ['GSM8K', 'ARC-Challenge', 'TruthfulQA', 'MBPP'];
  
  if (hardTasks.includes(taskName)) return 'hard';
  if (mediumTasks.includes(taskName)) return 'medium';
  return 'easy';
}

async function generateHistoricalData() {
  console.log('📊 Generating 30 days of historical benchmark data...');

  const models = await prisma.model.findMany({ where: { deprecated: false } });
  const tasks = await prisma.task.findMany({ where: { active: true } });

  const daysToGenerate = 30;
  let totalResults = 0;

  for (let dayOffset = daysToGenerate - 1; dayOffset >= 0; dayOffset--) {
    const runDate = subDays(new Date(), dayOffset);
    
    console.log(`  Day ${daysToGenerate - dayOffset}/${daysToGenerate}: ${runDate.toISOString().split('T')[0]}`);

    // Create benchmark run
    const run = await prisma.benchmarkRun.create({
      data: {
        runDate,
        status: 'completed',
        dataSource: 'synthetic_seed_data',
        sourceVersion: '1.0.0',
        completedAt: new Date(runDate.getTime() + 60 * 60 * 1000), // 1 hour later
        metadata: {
          generated: true,
          note: 'Synthetic data for demonstration purposes',
        },
      },
    });

    //  Create results for each model-task pair
    for (const model of models) {
      const modelTier = getModelTier(model.name);
      
      for (const task of tasks) {
        const taskDifficulty = getTaskDifficulty(task.name);
        const score = generateScore(modelTier, taskDifficulty);

        // Add slight temporal improvement trend (models get better over time)
        const improvementFactor = (daysToGenerate - dayOffset) * 0.001;
        const adjustedScore = Math.min(1.0, score + improvementFactor);

        await prisma.result.create({
          data: {
            modelId: model.id,
            taskId: task.id,
            runId: run.id,
            scores: {
              accuracy: parseFloat(adjustedScore.toFixed(4)),
              confidence: parseFloat((0.85 + Math.random() * 0.1).toFixed(4)),
            },
            timestamp: runDate,
            dataSource: 'synthetic_seed_data',
            rawOutput: {
              generated: true,
              model_tier: modelTier,
              task_difficulty: taskDifficulty,
            },
          },
        });

        totalResults++;
      }
    }
  }

  console.log(`✅ Generated ${totalResults} results across ${daysToGenerate} days`);
  console.log(`   Models: ${models.length}, Tasks: ${tasks.length}`);
  console.log(`   Results per day: ${models.length * tasks.length}`);
}

async function main() {
  await generateHistoricalData();
}

main()
  .catch((e) => {
    console.error('❌ Error generating sample data:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
