import React from 'react';
import { motion } from 'motion/react';
import { Sparkles, Brain, User, Wind } from 'lucide-react';

interface Archetype {
  name: string;
  description: string;
  score: number;
}

interface ArchetypeMapProps {
  archetypes: Archetype[];
  isLoading: boolean;
}

export function ArchetypeMap({ archetypes, isLoading }: ArchetypeMapProps) {
  if (isLoading) {
    return (
      <div className="h-[400px] flex flex-col items-center justify-center space-y-4">
        <Wind className="w-8 h-8 text-umbra-accent animate-pulse" />
        <p className="text-[10px] uppercase tracking-[0.2em] text-umbra-muted">Mapping subconscious architecture...</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {archetypes.map((archetype, idx) => (
        <motion.div
          key={archetype.name}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: idx * 0.1 }}
          className="bg-umbra-deep/40 border border-umbra-border p-6 rounded-xl space-y-4 group hover:border-umbra-accent/40 transition-all"
        >
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 border border-umbra-border flex items-center justify-center rounded-lg bg-white/[0.02]">
              {idx === 0 ? <Brain size={20} className="text-umbra-accent" /> : <User size={20} className="text-umbra-slate" />}
            </div>
            <span className="text-2xl font-serif italic text-white/20">{archetype.score}%</span>
          </div>
          
          <div className="space-y-2">
            <h4 className="text-white font-serif italic text-xl">{archetype.name}</h4>
            <p className="text-xs text-umbra-slate leading-relaxed">
              {archetype.description}
            </p>
          </div>

          <div className="w-full bg-umbra-border/30 h-1 rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${archetype.score}%` }}
              className="bg-umbra-accent h-full shadow-[0_0_8px_rgba(99,102,241,0.5)]"
            />
          </div>
        </motion.div>
      ))}
    </div>
  );
}
