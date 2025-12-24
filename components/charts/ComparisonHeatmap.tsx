"use client";



interface HeatmapData {
  modelName: string;
  taskName: string;
  taskCategory: string;
  score: number;
}

interface ComparisonHeatmapProps {
  data: HeatmapData[];
}

export function ComparisonHeatmap({ data }: ComparisonHeatmapProps) {
  // Get unique models
  const models = Array.from(new Set(data.map(d => d.modelName)));
  
  // Get unique tasks with their categories
  const tasksMap = new Map<string, string>();
  data.forEach(d => {
      if (!tasksMap.has(d.taskName)) {
          tasksMap.set(d.taskName, d.taskCategory);
      }
  });

  // Sort tasks by category then name
  const tasks = Array.from(tasksMap.entries())
    .map(([name, category]) => ({ name, category }))
    .sort((a, b) => {
        if (a.category !== b.category) return a.category.localeCompare(b.category);
        return a.name.localeCompare(b.name);
    });
  
  // Helper to get score for specific model-task pair
  const getScore = (model: string, task: string) => {
    const entry = data.find(d => d.modelName === model && d.taskName === task);
    return entry ? entry.score : 0;
  };
  
  // Helper to get color based on score
  const getColor = (score: number) => {
    if (score >= 0.9) return 'bg-green-600 dark:bg-green-500';
    if (score >= 0.8) return 'bg-green-500 dark:bg-green-400';
    if (score >= 0.7) return 'bg-yellow-500 dark:bg-yellow-400';
    if (score >= 0.6) return 'bg-orange-500 dark:bg-orange-400';
    return 'bg-red-500 dark:bg-red-400';
  };

  // Helper to format category
  const formatCategory = (cat: string) => {
      const map: Record<string, string> = {
          'language_understanding': 'Language',
          'reasoning': 'Reasoning',
          'math': 'Math',
          'coding': 'Coding',
          'robustness': 'Robustness',
          'instruction_following': 'Instructions'
      };
      return map[cat] || cat.charAt(0).toUpperCase() + cat.slice(1);
  };
  
  return (
    <div className="w-full overflow-x-auto">
      <div className="inline-block min-w-full">
        <table className="w-full border-collapse">
          <thead>
            <tr>
              <th className="border border-border bg-secondary/10 px-4 py-2 text-left text-sm font-semibold sticky left-0 z-10 bg-background">
                Model / Task
              </th>
              {tasks.map((task) => (
                <th 
                  key={task.name}
                  className="border border-border bg-secondary/10 px-4 py-2 text-center text-sm font-semibold min-w-[120px]"
                >
                  <div className="text-[10px] uppercase tracking-wider text-secondary mb-1">
                      {formatCategory(task.category)}
                  </div>
                  {task.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {models.map((model) => (
              <tr key={model} className="hover:bg-secondary/5">
                <td className="border border-border px-4 py-2 text-sm font-medium sticky left-0 bg-background z-10">
                  {model}
                </td>
                {tasks.map((task) => {
                  const score = getScore(model, task.name);
                  return (
                    <td 
                      key={`${model}-${task.name}`}
                      className="border border-border px-4 py-2 text-center"
                    >
                      <div className="flex items-center justify-center gap-2">
                        <span className="text-sm font-mono">
                          {(score * 100).toFixed(1)}%
                        </span>
                        <div 
                          className={`w-3 h-3 rounded-full ${getColor(score)}`}
                          title={`Score: ${(score * 100).toFixed(2)}%`}
                        />
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
        
        {/* Legend */}
        <div className="mt-4 flex items-center gap-4 text-sm">
          <span className="font-medium">Score Range:</span>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-green-600"></div>
            <span>90-100%</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-green-500"></div>
            <span>80-90%</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
            <span>70-80%</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-orange-500"></div>
            <span>60-70%</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-red-500"></div>
            <span>&lt;60%</span>
          </div>
        </div>
      </div>
    </div>
  );
}
