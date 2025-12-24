"use client";

import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Legend, Tooltip } from 'recharts';

interface CapabilityData {
  category: string;
  score: number;
  fullMark: number;
}

interface CapabilityRadarChartProps {
  data: CapabilityData[];
  modelName: string;
}

export function CapabilityRadarChart({ data, modelName }: CapabilityRadarChartProps) {
  return (
    <div className="w-full h-[400px]">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart cx="50%" cy="50%" outerRadius="80%" data={data}>
          <PolarGrid stroke="var(--border)" />
          <PolarAngleAxis 
            dataKey="category" 
            tick={{ fill: 'var(--text-secondary)', fontSize: 12 }}
          />
          <PolarRadiusAxis 
            angle={90} 
            domain={[0, 1]}
            tick={{ fill: 'var(--text-secondary)' }}
            tickFormatter={(value) => `${(value * 100).toFixed(0)}%`}
          />
          <Radar 
            name={modelName}
            dataKey="score" 
            stroke="var(--accent)" 
            fill="var(--accent)" 
            fillOpacity={0.3}
            strokeWidth={2}
          />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: 'var(--background)',
              border: '1px solid var(--border)',
              borderRadius: '8px',
            }}
            formatter={(value: number) => `${(value * 100).toFixed(1)}%`}
          />
          <Legend wrapperStyle={{ color: 'var(--foreground)' }} />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
