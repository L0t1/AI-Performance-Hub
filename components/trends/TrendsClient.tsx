"use client";

import { useState, useMemo } from 'react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';

interface TrendsClientProps {
  models: any[];
  tasks: any[];
  historicalResults: any[];
}

export default function TrendsClient({ models, tasks, historicalResults }: TrendsClientProps) {
  const [selectedTaskIds, setSelectedTaskIds] = useState<string[]>([tasks[0]?.id || '']);
  const selectedTaskId = selectedTaskIds[0];

  const chartData = useMemo(() => {
    const dataMap = new Map<string, any>();
    
    historicalResults
      .filter(r => r.taskId === selectedTaskId)
      .forEach(r => {
        const date = new Date(r.timestamp).toISOString().split('T')[0];
        if (!dataMap.has(date)) {
          dataMap.set(date, { date });
        }
        const entry = dataMap.get(date);
        const modelName = models.find(m => m.id === r.modelId)?.name || r.modelId;
        entry[modelName] = r.scores?.accuracy || r.score;
      });
      
    return Array.from(dataMap.values()).sort((a, b) => a.date.localeCompare(b.date));
  }, [historicalResults, selectedTaskId, models]);

  const colors = [
    '#2563eb', '#db2777', '#16a34a', '#d97706', '#7c3aed', '#0891b2', 
    '#dc2626', '#4f46e5', '#be185d', '#059669'
  ];

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Performance Trends</h1>
      <p className="text-secondary mb-8">Historical performance tracking over the last 30 days.</p>

      {/* Controls */}
      <div className="mb-8 p-6 border border-border rounded-lg bg-background">
        <label className="block text-sm font-medium mb-3">Select Benchmark Task</label>
        <div className="flex flex-wrap gap-2">
          {tasks.map(t => (
            <button
              key={t.id}
              onClick={() => setSelectedTaskIds([t.id])}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                selectedTaskId === t.id
                  ? 'bg-primary text-white'
                  : 'bg-secondary/10 hover:bg-secondary/20 text-secondary-foreground'
              }`}
            >
              {t.displayName || t.name}
            </button>
          ))}
        </div>
        </div>
        
        {/* Selected Task Description */}
        {selectedTaskId && (
          <div className="mt-4 pt-4 border-t border-border">
             <p className="text-sm text-secondary italic">
               <span className="font-semibold not-italic text-foreground">About this task: </span>
               {tasks.find(t => t.id === selectedTaskId)?.description || "No description available."}
             </p>
          </div>
        )}

      {/* Chart */}
      <div className="border border-border rounded-lg p-6 h-[500px]">
         <ResponsiveContainer width="100%" height="100%">
           <LineChart data={chartData}>
             <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" opacity={0.3} />
             <XAxis 
                dataKey="date" 
                tick={{fontSize: 12}} 
                tickFormatter={(val) => val.slice(5)} // Show MM-DD
             />
             <YAxis domain={['auto', 'auto']} width={40} />
             <Tooltip 
               contentStyle={{ backgroundColor: 'var(--background)', borderColor: 'var(--border)' }}
               labelStyle={{ fontWeight: 'bold', marginBottom: '8px' }}
             />
             <Legend />
             {models.map((m, i) => (
                <Line 
                  key={m.id}
                  type="monotone" 
                  dataKey={m.name} 
                  stroke={colors[i % colors.length]} 
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 6 }}
                />
             ))}
           </LineChart>
         </ResponsiveContainer>
      </div>
      
      <div className="mt-8 text-center text-sm text-secondary">
        Showing synthetic backfilled history based on real current data points for demonstration.
      </div>
    </div>
  );
}
