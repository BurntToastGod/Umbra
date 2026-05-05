import React from 'react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { format } from 'date-fns';
import { JournalEntry } from '../types';

interface ProgressCoreProps {
  entries: JournalEntry[];
}

export function ProgressCore({ entries }: ProgressCoreProps) {
  const chartData = entries.slice().reverse().map(e => ({
    date: format(e.createdAt, 'MMM d'),
    length: e.content.length,
    timestamp: e.createdAt
  }));

  return (
    <div className="space-y-10">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-umbra-deep/20 border border-umbra-border p-6 rounded-xl space-y-4">
          <h4 className="text-[10px] font-bold uppercase tracking-widest text-umbra-muted">Expression Intensity</h4>
          <div className="h-[200px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorLen" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis 
                  dataKey="date" 
                  hide={true}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#080809', border: '1px solid #1e293b', borderRadius: '8px' }}
                  itemStyle={{ color: '#6366f1' }}
                />
                <Area type="monotone" dataKey="length" stroke="#6366f1" fillOpacity={1} fill="url(#colorLen)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <p className="text-[10px] text-umbra-slate leading-relaxed italic">
            "Depth of exploration is measured through the volume of shadows unmasked."
          </p>
        </div>

        <div className="bg-umbra-deep/20 border border-umbra-border p-6 rounded-xl space-y-4">
          <h4 className="text-[10px] font-bold uppercase tracking-widest text-umbra-muted">Frequency Core</h4>
          <div className="flex-1 flex items-center justify-center pt-8">
            <div className="text-center">
              <div className="text-5xl font-serif italic text-white">{entries.length}</div>
              <div className="text-[10px] uppercase tracking-[0.2em] text-umbra-muted mt-2">Total Reflections</div>
            </div>
          </div>
          <div className="grid grid-cols-7 gap-1 pt-4">
            {Array.from({ length: 14 }).map((_, i) => (
              <div 
                key={i} 
                className={`aspect-square rounded-[2px] ${i < entries.length ? 'bg-umbra-accent/40' : 'bg-umbra-border/30'}`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
