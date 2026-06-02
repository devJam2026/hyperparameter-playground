'use client';

import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';

interface ChartDataItem {
  name: string;
  logit: number;
  rawProbability: number; // In percentage (0-100)
  tempProbability: number; // In percentage (0-100)
}

interface SoftmaxChartProps {
  data: ChartDataItem[];
  temperature: number;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    value: number;
    payload: {
      logit: number;
    };
  }>;
  label?: string;
  temperature: number;
}

const CustomTooltip = ({ active, payload, label, temperature }: CustomTooltipProps) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#091122]/95 border border-white/10 p-3 rounded-lg shadow-xl text-xs space-y-1.5 backdrop-blur-md">
        <p className="font-bold text-slate-200 uppercase tracking-wider">Token: &quot;{label}&quot;</p>
        <p className="text-slate-400">Logit Value: <span className="font-mono text-slate-200 font-bold">{payload[0].payload.logit}</span></p>
        <p className="text-indigo-400 font-semibold">Original Prob: <span className="font-mono font-bold">{payload[0].value.toFixed(1)}%</span></p>
        <p className="text-fuchsia-400 font-semibold">T = {temperature} Prob: <span className="font-mono font-bold">{payload[1].value.toFixed(1)}%</span></p>
      </div>
    );
  }
  return null;
};

export default function SoftmaxChart({ data, temperature }: SoftmaxChartProps) {
  return (
    <div className="w-full h-80 bg-slate-950/45 p-4 rounded-xl border border-slate-900 shadow-inner">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{
            top: 20,
            right: 10,
            left: -15,
            bottom: 5,
          }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.02)" />
          <XAxis
            dataKey="name"
            stroke="#475569"
            fontSize={11}
            tickLine={false}
            tick={{ fill: '#94a3b8', fontWeight: 600 }}
          />
          <YAxis
            stroke="#475569"
            fontSize={10}
            tickLine={false}
            tickFormatter={(value) => `${value}%`}
            tick={{ fill: '#64748b' }}
          />
          <Tooltip content={<CustomTooltip temperature={temperature} />} cursor={{ fill: 'rgba(255,255,255,0.01)' }} />
          <Legend
            verticalAlign="top"
            height={36}
            iconSize={10}
            iconType="circle"
            wrapperStyle={{ fontSize: '11px', fontWeight: 600, paddingBottom: '10px' }}
          />
          
          <Bar
            name="Original Prob (T = 1.0)"
            dataKey="rawProbability"
            fill="#6366f1"
            radius={[4, 4, 0, 0]}
            maxBarSize={50}
          >
            {data.map((entry, index) => (
              <Cell key={`cell-raw-${index}`} fill="url(#indigoGradient)" />
            ))}
          </Bar>
          
          <Bar
            name={`Adjusted Prob (T = ${temperature})`}
            dataKey="tempProbability"
            fill="#d946ef"
            radius={[4, 4, 0, 0]}
            maxBarSize={50}
          >
            {data.map((entry, index) => (
              <Cell key={`cell-temp-${index}`} fill="url(#fuchsiaGradient)" />
            ))}
          </Bar>

          {/* Defining color gradients */}
          <defs>
            <linearGradient id="indigoGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6366f1" stopOpacity={0.85} />
              <stop offset="100%" stopColor="#4f46e5" stopOpacity={0.2} />
            </linearGradient>
            <linearGradient id="fuchsiaGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#d946ef" stopOpacity={0.85} />
              <stop offset="100%" stopColor="#c084fc" stopOpacity={0.2} />
            </linearGradient>
          </defs>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
