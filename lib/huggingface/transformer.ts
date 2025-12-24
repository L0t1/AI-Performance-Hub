import { prisma } from '@/lib/prisma';
import type { HFModel } from './client';

/**
 * Transform Hugging Face data to our Prisma schema
 */
export async function syncHFDataToDatabase(hfModels: HFModel[]) {
  console.log(`📥 Syncing ${hfModels.length} models from Hugging Face...`);
  
  const results = [];
  
  for (const hfModel of hfModels) {
    try {
      // Extract provider from model name (e.g., "meta-llama/Llama-2" -> "Meta")
      const provider = extractProvider(hfModel.name);
      const { name, version } = parseModelName(hfModel.name);
      
      // Upsert model
      const model = await prisma.model.upsert({
        where: { name_version: { name, version } },
        update: {
          deprecated: false,
        },
        create: {
          name,
          version,
          provider,
          releaseDate: new Date(),
          deprecated: false,
          metadata: {
            description: getModelDescription(name + (version ? '-' + version : '')),
          }
        },
      });
      
      // Create benchmark run
      const run = await prisma.benchmarkRun.create({
        data: {
          runDate: new Date(),
          status: 'completed',
          dataSource: 'huggingface_leaderboard',
          sourceVersion: new Date().toISOString(),
          completedAt: new Date(),
          metadata: {
            source: 'Hugging Face Open LLM Leaderboard',
            models_synced: hfModels.length,
          },
        },
      });
      
      // Store results for each task
      for (const [taskName, score] of Object.entries(hfModel.scores)) {
        // Find or create task
        const task = await prisma.task.upsert({
          where: { name: taskName },
          update: {
             description: getTaskDescription(taskName), // Update description on sync
          },
          create: {
            name: taskName,
            displayName: formatTaskName(taskName),
            category: categorizeTask(taskName),
            description: getTaskDescription(taskName),
            metrics: ['accuracy'],
            active: true,
          },
        });
        
        // Create result
        await prisma.result.create({
          data: {
            modelId: model.id,
            taskId: task.id,
            runId: run.id,
            scores: {
              accuracy: score,
            },
            timestamp: new Date(),
            dataSource: 'huggingface_leaderboard',
          },
        });
      }
      
      results.push({ model: name, success: true });
    } catch (error) {
      console.error(`Error syncing model ${hfModel.name}:`, error);
      results.push({ model: hfModel.name, success: false, error: String(error) });
    }
  }
  
  console.log(`✅ Sync complete: ${results.filter(r => r.success).length}/${results.length} successful`);
  return results;
}

/**
 * Extract provider from model name
 */
function extractProvider(modelName: string): string {
  const lowerName = modelName.toLowerCase();
  
  if (lowerName.includes('gpt') || lowerName.includes('openai')) return 'OpenAI';
  if (lowerName.includes('claude') || lowerName.includes('anthropic')) return 'Anthropic';
  if (lowerName.includes('gemini') || lowerName.includes('google')) return 'Google';
  if (lowerName.includes('llama') || lowerName.includes('meta')) return 'Meta';
  if (lowerName.includes('mistral') || lowerName.includes('mixtral')) return 'Mistral AI';
  
  // Default to first part before slash
  if (modelName.includes('/')) {
    return modelName.split('/')[0];
  }
  
  return 'Unknown';
}

/**
 * Parse model name into name and version
 */
function parseModelName(fullName: string): { name: string; version: string } {
  // Handle formats like "meta-llama/Llama-2-70b" or "gpt-4-0613"
  const parts = fullName.split('/');
  const modelPart = parts[parts.length - 1];
  
  // Try to extract version (numbers at the end)
  const versionMatch = modelPart.match(/[-_](\d+[\w.-]*?)$/);
  
  if (versionMatch) {
    const name = modelPart.slice(0, versionMatch.index);
    const version = versionMatch[1];
    return { name, version };
  }
  
  // No version found, use timestamp
  return {
    name: modelPart,
    version: new Date().toISOString().split('T')[0],
  };
}

/**
 * Format task name for display
 */
/**
 * Format task name for display
 */
function formatTaskName(taskName: string): string {
  const names: Record<string, string> = {
    'arc': 'AI2 Reasoning Challenge',
    'hellaswag': 'HellaSwag',
    'mmlu': 'Massive Multitask Language Understanding',
    'truthfulqa': 'TruthfulQA',
    'winogrande': 'Winogrande',
    'gsm8k': 'Grade School Math 8K',
    'humaneval': 'HumanEval',
  };
  
  return names[taskName.toLowerCase()] || taskName;
}

/**
 * Get user-friendly description for tasks
 */
function getTaskDescription(taskName: string): string {
  const descriptions: Record<string, string> = {
    'arc': 'Evaluates reasoning power using grade-school science questions.',
    'hellaswag': 'Tests common sense reasoning and ability to predict the next sentence in a context.',
    'mmlu': 'Measures general knowledge and problem solving across 57 subjects like math, history, and law.',
    'truthfulqa': 'Measures whether a model produces truthful answers and avoids common misconceptions.',
    'winogrande': 'Tests robust commonsense reasoning with difficult pronoun ambiguity problems.',
    'gsm8k': 'Tests the ability to solve multi-step grade school math problems.',
    'humaneval': 'Tests code generation capabilities by solving Python coding problems.',
  };
  return descriptions[taskName.toLowerCase()] || `Benchmark task: ${taskName}`;
}

/**
 * Get user-friendly description for models
 */
function getModelDescription(modelName: string): string {
  const n = modelName.toLowerCase();
  if (n.includes('gpt-4o')) return "OpenAI's latest flagship model, optimized for speed and multimodal capabilities.";
  if (n.includes('llama-3.1')) return "Meta's powerful open-weights model, setting the standard for open source performance.";
  if (n.includes('claude-3-5')) return "Anthropic's balanced model known for high reasoning and coding capability.";
  if (n.includes('gemini-1.5')) return "Google's model featuring a massive context window for processing long documents.";
  if (n.includes('mixtral')) return "Mistral AI's sparse mixture-of-experts model, offering efficiency and performance.";
  if (n.includes('qwen')) return "Alibaba's comprehensive open-weights model excelling in coding and mathematics.";
  return "A high-performance Large Language Model.";
}

/**
 * Categorize task by name
 */
function categorizeTask(taskName: string): string {
  const categories: Record<string, string> = {
    'arc': 'reasoning',
    'hellaswag': 'reasoning',
    'mmlu': 'language_understanding',
    'truthfulqa': 'reasoning',
    'winogrande': 'robustness',
    'gsm8k': 'math',
    'humaneval': 'coding',
  };
  
  return categories[taskName.toLowerCase()] || 'other';
}
