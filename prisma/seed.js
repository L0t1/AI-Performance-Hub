require('dotenv').config();
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Create methodology version
  const methodology = await prisma.methodology.upsert({
    where: { version: '1.0.0' },
    update: {},
    create: {
      version: '1.0.0',
      description: `# Benchmarking Methodology v1.0.0

## Data Source
Primary data source: Hugging Face Open LLM Leaderboard

## Update Frequency
Daily automated updates (best-effort)

## Benchmark Tasks
See Task table for current coverage

## Scoring
Raw scores from source datasets, no normalization applied in v1.0.0`,
      limitations: `# Known Limitations (v1.0.0)

1. **Data Execution**: Using existing Hugging Face benchmark data, not running custom LLM tests
2. **Update Frequency**: Dependent on Hugging Face data refresh cadence  
3. **Incomplete Metrics**: Missing latency, cost, and detailed fairness metrics
4. **Limited Benchmark Diversity**: Constrained to HF leaderboard tasks

All limitations are transparent and documented.`,
      coverage: {
        covered: ['language_understanding', 'reasoning', 'math', 'coding'],
        missing: ['latency', 'cost', 'detailed_fairness', 'adversarial_robustness'],
      },
    },
  });
  console.log('✓ Created methodology:', methodology.version);

  // Create popular LLM models
  const models = await Promise.all([
    prisma.model.upsert({
      where: { name_version: { name: 'GPT-4', version: '0613' } },
      update: {},
      create: {
        name: 'GPT-4',
        version: '0613',
        provider: 'OpenAI',
        releaseDate: new Date('2023-06-13'),
        deprecated: false,
      },
    }),
    prisma.model.upsert({
      where: { name_version: { name: 'GPT-4 Turbo', version: '1106' } },
      update: {},
      create: {
        name: 'GPT-4 Turbo',
        version: '1106',
        provider: 'OpenAI',
        releaseDate: new Date('2023-11-06'),
        deprecated: false,
      },
    }),
    prisma.model.upsert({
      where: { name_version: { name: 'GPT-3.5 Turbo', version: '0613' } },
      update: {},
      create: {
        name: 'GPT-3.5 Turbo',
        version: '0613',
        provider: 'OpenAI',
        releaseDate: new Date('2023-06-13'),
        deprecated: false,
      },
    }),
    prisma.model.upsert({
      where: { name_version: { name: 'Claude 3 Opus', version: '20240229' } },
      update: {},
      create: {
        name: 'Claude 3 Opus',
        version: '20240229',
        provider: 'Anthropic',
        releaseDate: new Date('2024-02-29'),
        deprecated: false,
      },
    }),
    prisma.model.upsert({
      where: { name_version: { name: 'Claude 3.5 Sonnet', version: '20241022' } },
      update: {},
      create: {
        name: 'Claude 3.5 Sonnet',
        version: '20241022',
        provider: 'Anthropic',
        releaseDate: new Date('2024-10-22'),
        deprecated: false,
      },
    }),
    prisma.model.upsert({
      where: { name_version: { name: 'Gemini 1.5 Pro', version: '001' } },
      update: {},
      create: {
        name: 'Gemini 1.5 Pro',
        version: '001',
        provider: 'Google',
        releaseDate: new Date('2024-02-15'),
        deprecated: false,
      },
    }),
    prisma.model.upsert({
      where: { name_version: { name: 'Llama 3.1', version: '405B' } },
      update: {},
      create: {
        name: 'Llama 3.1',
        version: '405B',
        provider: 'Meta',
        releaseDate: new Date('2024-07-23'),
        deprecated: false,
      },
    }),
    prisma.model.upsert({
      where: { name_version: { name: 'Llama 3.1', version: '70B' } },
      update: {},
      create: {
        name: 'Llama 3.1',
        version: '70B',
        provider: 'Meta',
        releaseDate: new Date('2024-07-23'),
        deprecated: false,
      },
    }),
    prisma.model.upsert({
      where: { name_version: { name: 'Mixtral', version: '8x7B' } },
      update: {},
      create: {
        name: 'Mixtral',
        version: '8x7B',
        provider: 'Mistral AI',
        releaseDate: new Date('2023-12-11'),
        deprecated: false,
      },
    }),
    prisma.model.upsert({
      where: { name_version: { name: 'Mistral', version: 'Large' } },
      update: {},
      create: {
        name: 'Mistral',
        version: 'Large',
        provider: 'Mistral AI',
        releaseDate: new Date('2024-07-24'),
        deprecated: false,
      },
    }),
  ]);
  console.log(`✓ Created ${models.length} models`);

  // Create benchmark tasks
  const tasks = await Promise.all([
    // Language Understanding
    prisma.task.upsert({
      where: { name: 'MMLU' },
      update: {},
      create: {
        name: 'MMLU',
        displayName: 'Massive Multitask Language Understanding',
        category: 'language_understanding',
        description: 'Multiple-choice questions across 57 subjects including STEM, humanities, and social sciences',
        metrics: ['accuracy'],
        externalId: 'hendrycksTest-abstract_algebra,hendrycksTest-anatomy,...',
        active: true,
      },
    }),
    prisma.task.upsert({
      where: { name: 'ARC-Challenge' },
      update: {},
      create: {
        name: 'ARC-Challenge',
        displayName: 'AI2 Reasoning Challenge',
        category: 'reasoning',
        description: 'Grade-school science questions requiring reasoning',
        metrics: ['accuracy'],
        externalId: 'ai2_arc',
        active: true,
      },
    }),
    // Mathematics
    prisma.task.upsert({
      where: { name: 'GSM8K' },
      update: {},
      create: {
        name: 'GSM8K',
        displayName: 'Grade School Math 8K',
        category: 'math',
        description: 'Grade school math word problems requiring multi-step reasoning',
        metrics: ['accuracy'],
        externalId: 'gsm8k',
        active: true,
      },
    }),
    prisma.task.upsert({
      where: { name: 'MATH' },
      update: {},
      create: {
        name: 'MATH',
        displayName: 'MATH Dataset',
        category: 'math',
        description: 'Competition-level mathematics problems',
        metrics: ['accuracy'],
        externalId: 'hendrycksTest-abstract_algebra',
        active: true,
      },
    }),
    // Code Generation
    prisma.task.upsert({
      where: { name: 'HumanEval' },
      update: {},
      create: {
        name: 'HumanEval',
        displayName: 'HumanEval',
        category: 'coding',
        description: 'Python programming problems with function signatures and docstrings',
        metrics: ['pass@1'],
        externalId: 'openai_humaneval',
        active: true,
      },
    }),
    prisma.task.upsert({
      where: { name: 'MBPP' },
      update: {},
      create: {
        name: 'MBPP',
        displayName: 'Mostly Basic Python Problems',
        category: 'coding',
        description: 'Entry-level Python programming problems',
        metrics: ['pass@1'],
        externalId: 'mbpp',
        active: true,
      },
    }),
    // Instruction Following
    prisma.task.upsert({
      where: { name: 'IFEval' },
      update: {},
      create: {
        name: 'IFEval',
        displayName: 'Instruction Following Eval',
        category: 'instruction_following',
        description: 'Tests ability to follow specific formatting and content instructions',
        metrics: ['strict_accuracy', 'loose_accuracy'],
        externalId: 'ifeval',
        active: true,
      },
    }),
    // Reasoning
    prisma.task.upsert({
      where: { name: 'HellaSwag' },
      update: {},
      create: {
        name: 'HellaSwag',
        displayName: 'HellaSwag',
        category: 'reasoning',
        description: 'Commonsense reasoning about physical situations',
        metrics: ['accuracy'],
        externalId: 'hellaswag',
        active: true,
      },
    }),
    prisma.task.upsert({
      where: { name: 'TruthfulQA' },
      update: {},
      create: {
        name: 'TruthfulQA',
        displayName: 'TruthfulQA',
        category: 'reasoning',
        description: 'Tests tendency to reproduce common falsehoods',
        metrics: ['accuracy'],
        externalId: 'truthful_qa',
        active: true,
      },
    }),
    // Robustness
    prisma.task.upsert({
      where: { name: 'Winogrande' },
      update: {},
      create: {
        name: 'Winogrande',
        displayName: 'Winogrande',
        category: 'robustness',
        description: 'Pronoun resolution requiring commonsense reasoning',
        metrics: ['accuracy'],
        externalId: 'winogrande',
        active: true,
      },
    }),
  ]);
  console.log(`✓ Created ${tasks.length} benchmark tasks`);

  console.log('✅ Database seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
