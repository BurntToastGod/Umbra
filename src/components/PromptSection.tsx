import React from 'react';
import { Sparkles, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'motion/react';

interface PromptSectionProps {
  prompt: string;
  onRefresh: () => void;
  isLoading: boolean;
}

export function PromptSection({ prompt, onRefresh, isLoading }: PromptSectionProps) {
  return (
    <div className="relative overflow-hidden bg-umbra-deep/50 border border-umbra-border rounded-xl p-8 group transition-all hover:bg-umbra-deep/80">
      <div className="absolute top-0 right-0 p-4">
        <Sparkles className="w-5 h-5 text-umbra-accent/30 group-hover:text-umbra-accent transition-colors duration-700" />
      </div>
      
      <div className="space-y-6">
        <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-umbra-muted">The Activity</h3>
        
        <AnimatePresence mode="wait">
          <motion.p
            key={prompt}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="text-2xl md:text-3xl font-serif italic font-medium leading-relaxed text-white"
          >
            {isLoading ? "Consulting the subconscious..." : prompt}
          </motion.p>
        </AnimatePresence>

        <div className="pt-4 flex items-center gap-4">
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={onRefresh}
            disabled={isLoading}
            className="text-umbra-muted hover:text-white hover:bg-white/5 transition-all text-[10px] uppercase tracking-widest flex items-center gap-2 border border-transparent hover:border-umbra-border"
          >
            <RefreshCw className={`w-3 h-3 ${isLoading ? 'animate-spin' : ''}`} />
            Seek New Path
          </Button>
          <div className="h-[1px] flex-1 bg-gradient-to-r from-umbra-border to-transparent" />
        </div>
      </div>
    </div>
  );
}
