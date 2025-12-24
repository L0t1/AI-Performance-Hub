"use client";

import { useState, useMemo } from 'react';
import { PerformanceLineChart } from '@/components/charts/PerformanceLineChart';
import { CapabilityRadarChart } from '@/components/charts/CapabilityRadarChart';
import { ComparisonHeatmap } from '@/components/charts/ComparisonHeatmap';
import Link from 'next/link';

// Types for the real data
interface DashboardProps {
  models: any[];
  tasks: any[];
  benchmarks: any[]; // Recent results
  trends: any[];     // Time series data
}

export default function DashboardClient({ models, tasks, benchmarks, trends }: DashboardProps) {
  const [selectedModelId, setSelectedModelId] = useState(models[0]?.id || '');
  const [selectedTaskId, setSelectedTaskId] = useState(tasks[0]?.id || '');
  
  // Derived state
  const selectedModel = models.find(m => m.id === selectedModelId) || models[0];
  const selectedTask = tasks.find(t => t.id === selectedTaskId) || tasks[0];
  
  // Filter trends for selected view
  const chartData = useMemo(() => {
    // If we have real trend data from API/DB
    if (trends && trends.length > 0) {
      const modelTrends = trends.find(t => t.modelId === selectedModelId);
      if (modelTrends && modelTrends.data) {
        return modelTrends.data;
      }
    }
    
    // Fallback if no specific trend found (e.g. only 1 data point)
    // Create a flat line or single point
    const latestResult = benchmarks.find(
      r => r.modelId === selectedModelId && r.taskId === selectedTaskId
    );
    
    if (latestResult) {
      return [{
        date: new Date(latestResult.timestamp).toISOString().split('T')[0],
        score: latestResult.scores.accuracy || latestResult.score,
      }];
    }
    
    return [];
  }, [trends, selectedModelId, selectedTaskId, benchmarks]);

  // Capability data for radar chart
  const capabilityData = useMemo(() => {
    if (!selectedModel) return [];
    
    // Aggregate scores by category for this model
    // Find latest result for each task for this model
    const latestResults = benchmarks
      .filter(r => r.modelId === selectedModelId)
      .reduce((acc, result) => {
        // Use result.task.category
        const category = result.task?.category || 'other';
        if (!acc[category]) acc[category] = [];
        acc[category].push(result.scores?.accuracy || result.score || 0);
        return acc;
      }, {} as Record<string, number[]>);
      
    // Calculate average per category
    return Object.entries(latestResults).map(([category, scores]) => ({
      category: category.charAt(0).toUpperCase() + category.slice(1).replace('_', ' '),
      score: (scores as number[]).reduce((a, b) => a + b, 0) / (scores as number[]).length,
      fullMark: 1.0,
    }));
  }, [selectedModelId, benchmarks]);

  // Heatmap data
  const heatmapData = useMemo(() => {
    // Flatten benchmarks into heatmap format
    // Use a Map to only get latest result per model/task pair
    const latestMap = new Map();
    
    benchmarks.forEach(r => {
      const key = `${r.modelId}-${r.taskId}`;
      if (!latestMap.has(key) || new Date(r.timestamp) > new Date(latestMap.get(key).timestamp)) {
        latestMap.set(key, r);
      }
    });
    
    return Array.from(latestMap.values()).map(r => ({
      modelId: r.modelId,
      modelName: r.model.name,
      taskId: r.taskId,
      taskName: r.task.displayName || r.task.name,
      taskCategory: r.task.category,
      score: r.scores?.accuracy || r.score || 0,
      timestamp: r.timestamp,
    }));
  }, [benchmarks]);

  if (!models.length) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <h1 className="text-2xl font-bold mb-4">No Data Available</h1>
        <p className="mb-4">The database is empty. Please run the sync script.</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">LLM Benchmark Dashboard</h1>
        <p className="text-secondary">Interactive visualizations showing model performance across tasks and time</p>
      </div>

      {/* Data Freshness Indicator */}
      <div className="mb-6 flex items-center gap-4">
        <div className="flex items-center gap-2 px-4 py-2 bg-green-500/10 border border-green-500/20 rounded-lg">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-sm font-medium">Real Data Active</span>
        </div>
        <span className="text-sm text-secondary">
          Last updated: {new Date().toLocaleDateString()}
        </span>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="border border-border rounded-lg p-6">
          <div className="text-sm text-secondary mb-1">Models Tracked</div>
          <div className="text-3xl font-bold">{models.length}</div>
        </div>
        <div className="border border-border rounded-lg p-6">
          <div className="text-sm text-secondary mb-1">Benchmark Tasks</div>
          <div className="text-3xl font-bold">{tasks.length}</div>
        </div>
        <div className="border border-border rounded-lg p-6">
          <div className="text-sm text-secondary mb-1">Total Results</div>
          <div className="text-3xl font-bold">{benchmarks.length}</div>
        </div>
        <div className="border border-border rounded-lg p-6">
          <div className="text-sm text-secondary mb-1">Top Model</div>
          <div className="text-3xl font-bold text-accent">
             {/* Simple logic for top model: highest average score from heatmap */}
             {models.find(m => m.id === heatmapData.sort((a,b) => b.score - a.score)[0]?.modelId)?.name || '-'}
          </div>
        </div>
      </div>

      {/* Performance Over Time */}
      <section className="mb-12">
        <div className="mb-4">
          <h2 className="text-2xl font-bold mb-2">Performance Trends</h2>
          <p className="text-sm text-secondary">Track how model accuracy changes over time</p>
        </div>
        
        <div className="border border-border rounded-lg p-6 mb-4">
          <div className="grid md:grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium mb-2">Select Model</label>
              <select 
                value={selectedModelId}
                onChange={(e) => setSelectedModelId(e.target.value)}
                className="w-full px-4 py-2 border border-border rounded-lg bg-background"
              >
                {models.map(m => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.provider})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Select Task</label>
              <select 
                value={selectedTaskId}
                onChange={(e) => setSelectedTaskId(e.target.value)}
                className="w-full px-4 py-2 border border-border rounded-lg bg-background"
              >
                {tasks.map(t => (
                  <option key={t.id} value={t.id}>
                    {t.displayName || t.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          
          {chartData.length > 0 ? (
             <PerformanceLineChart 
               data={chartData}
               modelName={selectedModel.name}
               taskName={selectedTask.displayName || selectedTask.name}
             />
          ) : (
             <div className="h-[300px] flex items-center justify-center text-secondary">
               No history data available yet for this combination
             </div>
          )}
        </div>
      </section>

      {/* Capability Profile */}
      <section className="mb-12">
        <div className="mb-4">
          <h2 className="text-2xl font-bold mb-2">Capability Profile</h2>
          <p className="text-sm text-secondary">Strengths for {selectedModel.name} based on available benchmarks</p>
        </div>
        
        <div className="border border-border rounded-lg p-6">
          {capabilityData.length > 0 ? (
            <CapabilityRadarChart 
                data={capabilityData}
                modelName={selectedModel.name}
            />
          ) : (
            <div className="h-[300px] flex items-center justify-center text-secondary">
                Not enough category data for profile
            </div>
          )}
        </div>
      </section>

      {/* Cross-Model Comparison Heatmap */}
      <section className="mb-12">
        <div className="mb-4">
          <h2 className="text-2xl font-bold mb-2">Model × Task Performance Matrix</h2>
          <p className="text-sm text-secondary">Compare all models across all tasks</p>
        </div>
        
        <div className="border border-border rounded-lg p-6">
          <ComparisonHeatmap data={heatmapData} />
        </div>
      </section>

      <div className="text-center text-sm text-secondary">
          <Link href="/methodology" className="hover:text-accent underline">
              View Methodology & Data Sources
          </Link>
      </div>
    </div>
  );
}
