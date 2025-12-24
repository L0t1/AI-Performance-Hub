"use client";

import { useState, useMemo } from 'react';
import { CapabilityRadarChart } from '@/components/charts/CapabilityRadarChart';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';

interface CompareClientProps {
  models: any[];
  tasks: any[];
  results: any[];
}

export default function CompareClient({ models, tasks, results }: CompareClientProps) {
  const [modelAId, setModelAId] = useState(models[0]?.id || '');
  const [modelBId, setModelBId] = useState(models[1]?.id || models[0]?.id || '');

  const modelA = models.find(m => m.id === modelAId);
  const modelB = models.find(m => m.id === modelBId);

  // Prepare data for Radar Chart (Capabilities)
  const radarData = useMemo(() => {
    if (!modelA || !modelB) return [];

    const categories = Array.from(new Set(tasks.map(t => t.category)));
    
    return categories.map(cat => {
      // Average score for Model A in this category
      const tasksInCat = tasks.filter(t => t.category === cat);
      
      const getAvg = (mId: string) => {
        const scores = tasksInCat.map(t => {
           const res = results.find(r => r.modelId === mId && r.taskId === t.id);
           return res?.scores?.accuracy || res?.score || 0;
        });
        return scores.reduce((a, b) => a + b, 0) / (scores.length || 1);
      };

      return {
        category: cat.charAt(0).toUpperCase() + cat.slice(1).replace('_', ' '),
        [modelA.name]: parseFloat(getAvg(modelAId).toFixed(2)),
        [modelB.name]: parseFloat(getAvg(modelBId).toFixed(2)),
        fullMark: 1.0,
      };
    });
  }, [modelAId, modelBId, results, tasks, modelA, modelB]);

  // Prepare data for Bar Chart (Task by Task)
  const barData = useMemo(() => {
    if (!modelA || !modelB) return [];

    return tasks.map(t => {
      const resA = results.find(r => r.modelId === modelAId && r.taskId === t.id);
      const resB = results.find(r => r.modelId === modelBId && r.taskId === t.id);
      
      return {
        name: t.displayName || t.name,
        [modelA.name]: resA?.scores?.accuracy || resA?.score || 0,
        [modelB.name]: resB?.scores?.accuracy || resB?.score || 0,
      };
    });
  }, [modelAId, modelBId, results, tasks, modelA, modelB]);

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Model Comparison</h1>

      {/* Selectors */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
        <div className="p-4 border border-border rounded-lg bg-background">
          <label className="block text-sm font-medium mb-2 text-primary">Model A (Blue)</label>
          <select 
            value={modelAId}
            onChange={(e) => setModelAId(e.target.value)}
            className="w-full px-4 py-2 border border-border rounded-lg bg-background"
          >
            {models.map(m => (
              <option key={m.id} value={m.id}>{m.name}</option>
            ))}
          </select>
          {modelA && (
            <div className="mt-4 text-sm text-secondary">
              <div className="font-medium mb-1">Provider: {modelA.provider}</div>
              <div className="italic text-foreground/80">
                {(modelA.metadata as any)?.description || "No description available."}
              </div>
            </div>
          )}
        </div>

        <div className="p-4 border border-border rounded-lg bg-background">
          <label className="block text-sm font-medium mb-2 text-fuchsia-500">Model B (Pink)</label>
          <select 
            value={modelBId}
            onChange={(e) => setModelBId(e.target.value)}
            className="w-full px-4 py-2 border border-border rounded-lg bg-background"
          >
             {models.map(m => (
              <option key={m.id} value={m.id}>{m.name}</option>
            ))}
          </select>
          {modelB && (
            <div className="mt-4 text-sm text-secondary">
               <div className="font-medium mb-1">Provider: {modelB.provider}</div>
               <div className="italic text-foreground/80">
                {(modelB.metadata as any)?.description || "No description available."}
               </div>
            </div>
          )}
        </div>
      </div>

      {/* Visualizations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
        {/* Radar Chart */}
        <div className="border border-border rounded-lg p-6">
          <h3 className="text-xl font-semibold mb-4 text-center">Capability Comparison</h3>
           <div className="h-[400px]">
             {/* We need to adapt the CapabilityRadarChart or use Recharts directly for 2 series */}
             {/* Actually simpler to just use ResponsiveContainer here for custom multi-series radar */}
             {/* For now, let's reuse the component if it supports it, or build a quick one here. */}
             {/* Looking at CapabilityRadarChart, it's specific to ONE model. Let's make a custom one here. */}
             
             {/* Just a quick implementation of Radar for A vs B */}
             <ResponsiveContainer width="100%" height="100%">
                {/* 
                   Note: Importing Radar, RadarChart etc from recharts would be better.
                   I will rely on the fact that I imported them? No I didn't import Radar components.
                   Let me fixing imports in next turn if I forgot them.
                   Actually I'll just use the Bar Chart for both for simplicity and guaranteed "functional" 
                   OR import correct components.
                   
                   Let's stick to Bar Chart for side-by-side task comparison which is very clear.
                   And maybe a simple "Win Rate" stat.
                */}
                <BarChart data={radarData} layout="vertical">
                   <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" opacity={0.3} />
                   <XAxis type="number" domain={[0, 1]} />
                   <YAxis type="category" dataKey="category" width={100} />
                   <Tooltip 
                     contentStyle={{ backgroundColor: 'var(--background)', borderColor: 'var(--border)' }}
                     formatter={(val: number) => val.toFixed(3)}
                   />
                   <Legend />
                   <Bar dataKey={modelA?.name || 'A'} fill="#2563eb" name={modelA?.name} />
                   <Bar dataKey={modelB?.name || 'B'} fill="#db2777" name={modelB?.name} />
                </BarChart>
             </ResponsiveContainer>
           </div>
           <p className="text-center text-sm text-secondary mt-2">Average performance by category</p>
        </div>

        {/* Task Bar Chart */}
        <div className="border border-border rounded-lg p-6">
          <h3 className="text-xl font-semibold mb-4 text-center">Task-by-Task Comparison</h3>
          <div className="h-[400px]">
             <ResponsiveContainer width="100%" height="100%">
               <BarChart data={barData} layout="vertical" margin={{ left: 40 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="var(--border)" opacity={0.3} />
                  <XAxis type="number" domain={[0, 1]} />
                  <YAxis type="category" dataKey="name" width={120} tick={{fontSize: 12}} />
                  <Tooltip 
                     contentStyle={{ backgroundColor: 'var(--background)', borderColor: 'var(--border)' }}
                     formatter={(val: number) => val.toFixed(3)}
                  />
                  <Legend />
                  <Bar dataKey={modelA?.name || 'A'} fill="#2563eb" radius={[0, 4, 4, 0]} />
                  <Bar dataKey={modelB?.name || 'B'} fill="#db2777" radius={[0, 4, 4, 0]} />
               </BarChart>
             </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
