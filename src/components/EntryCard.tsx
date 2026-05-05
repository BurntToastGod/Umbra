import React from 'react';
import { JournalEntry } from '@/src/types';
import { format } from 'date-fns';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Calendar, Tag, ChevronRight } from 'lucide-react';

interface EntryCardProps {
  entry: JournalEntry;
  onClick: () => void;
}

export function EntryCard({ entry, onClick }: EntryCardProps) {
  return (
    <Card 
      className="bg-transparent border-umbra-border hover:bg-white/[0.02] transition-all cursor-pointer group rounded-xl overflow-hidden"
      onClick={onClick}
    >
      <CardHeader className="pb-3 border-b border-umbra-border/50">
        <div className="flex items-center justify-between">
          <CardTitle className="text-[10px] font-bold uppercase tracking-widest text-umbra-muted">
            {format(entry.createdAt, 'EEE, MMM d')}
          </CardTitle>
          <div className="w-2 h-2 rounded-full bg-umbra-accent/40 group-hover:bg-umbra-accent transition-colors" />
        </div>
      </CardHeader>
      <CardContent className="pt-4">
        <p className="line-clamp-2 text-slate-300 text-base font-serif italic leading-relaxed">
          {entry.content}
        </p>
        <div className="flex items-center gap-4 mt-6 pt-4 border-t border-umbra-border/30">
          <div className="flex gap-1.5 flex-wrap flex-1">
            {entry.tags ? entry.tags.slice(0, 2).map(tag => (
              <span key={tag} className="text-[9px] uppercase tracking-wider text-umbra-muted">
                #{tag}
              </span>
            )) : (
              <span className="text-[9px] uppercase tracking-wider text-umbra-muted">No Labels</span>
            )}
          </div>
          <ChevronRight className="w-3 h-3 text-umbra-muted group-hover:text-white transition-colors" />
        </div>
      </CardContent>
    </Card>
  );
}
