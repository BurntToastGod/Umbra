import React, { useState, useEffect } from 'react';
import { auth, db, signInWithGoogle } from './lib/firebase';
import { onAuthStateChanged, User, signOut } from 'firebase/auth';
import { 
  collection, 
  query, 
  where, 
  orderBy, 
  onSnapshot, 
  addDoc, 
  doc,
  updateDoc,
  serverTimestamp,
  Timestamp 
} from 'firebase/firestore';
import { Toaster, toast } from 'sonner';
import { 
  Plus, 
  History, 
  LayoutDashboard, 
  LogOut, 
  Moon, 
  ChevronRight,
  Send,
  Loader2,
  Settings,
  Sparkles
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { motion, AnimatePresence } from 'motion/react';
import { generateShadowPrompt, getEntryInsights } from './lib/gemini';
import { JournalEntry, ShadowPrompt } from './types';
import { EntryCard } from './components/EntryCard';
import { PromptSection } from './components/PromptSection';
import { ArchetypeMap } from './components/ArchetypeMap';
import { ProgressCore } from './components/ProgressCore';
import { getArchetypeMapping } from './lib/gemini';

type View = 'dashboard' | 'history' | 'writing' | 'insights' | 'archetypes' | 'progress';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [currentPrompt, setCurrentPrompt] = useState("");
  const [promptLoading, setPromptLoading] = useState(false);
  const [writingContent, setWritingContent] = useState("");
  const [saving, setSaving] = useState(false);
  const [insights, setInsights] = useState("");
  const [insightsLoading, setInsightsLoading] = useState(false);
  const [editingEntryId, setEditingEntryId] = useState<string | null>(null);
  const [showGuide, setShowGuide] = useState(false);
  const [archetypes, setArchetypes] = useState<any[]>([]);
  const [archetypesLoading, setArchetypesLoading] = useState(false);

  const fetchArchetypes = async () => {
    if (entries.length < 1) return;
    setArchetypesLoading(true);
    const data = await getArchetypeMapping(entries.map(e => e.content));
    setArchetypes(data);
    setArchetypesLoading(false);
  };

  useEffect(() => {
    const hasSeenGuide = localStorage.getItem('umbra_guide_seen');
    if (user && !hasSeenGuide) {
      setShowGuide(true);
    }
  }, [user]);

  const dismissGuide = () => {
    localStorage.setItem('umbra_guide_seen', 'true');
    setShowGuide(false);
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, 'entries'),
      where('userId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as JournalEntry[];
      setEntries(docs);
    });

    return () => unsubscribe();
  }, [user]);

  useEffect(() => {
    if (user && !currentPrompt) {
      refreshPrompt();
    }
  }, [user]);

  const refreshPrompt = async () => {
    setPromptLoading(true);
    const p = await generateShadowPrompt();
    setCurrentPrompt(p);
    setPromptLoading(false);
  };

  const saveEntry = async () => {
    if (!user || !writingContent.trim()) return;

    setSaving(true);
    try {
      if (editingEntryId) {
        // Update existing entry
        const entryRef = doc(db, 'entries', editingEntryId);
        await updateDoc(entryRef, {
          content: writingContent,
          updatedAt: Date.now(),
        });
        toast.success("Reflection updated.");
      } else {
        // Create new entry
        const newEntry = {
          userId: user.uid,
          content: writingContent,
          promptId: currentPrompt,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };
        await addDoc(collection(db, 'entries'), newEntry);
        toast.success("Reflection saved.");
      }
      
      // Get AI insights after save/update
      setInsightsLoading(true);
      setCurrentView('insights');
      const analysis = await getEntryInsights(writingContent);
      setInsights(analysis);
      setInsightsLoading(false);

      setWritingContent("");
      setEditingEntryId(null);
    } catch (error) {
      toast.error("Process failed. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-umbra-black flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-umbra-accent animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-umbra-black flex items-center justify-center p-6 relative overflow-hidden font-sans">
        <div className="absolute inset-0 subtle-grid opacity-20 pointer-events-none" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-umbra-accent/10 rounded-full blur-[140px] opacity-40 -z-1" />
        
        <div className="max-w-md w-full relative z-10 text-center space-y-10">
          <div className="flex justify-center flex-col items-center gap-6">
            <div className="w-16 h-16 bg-umbra-deep border border-umbra-border flex items-center justify-center rounded-2xl rotate-12 shadow-2xl relative group">
              <Moon className="w-8 h-8 text-umbra-accent group-hover:scale-110 transition-transform duration-500" />
            </div>
            <div className="space-y-4">
              <h1 className="text-6xl font-bold font-display tracking-tight text-white">UMBRA</h1>
              <p className="text-slate-400 text-lg font-serif italic max-w-[280px] mx-auto leading-tight">
                "Finding illumination in the spaces you once feared to tread."
              </p>
            </div>
          </div>
          
          <div className="space-y-4">
            <Button 
              onClick={signInWithGoogle} 
              className="w-full h-14 bg-white text-black hover:bg-slate-200 text-lg font-medium rounded-none transition-all flex items-center justify-center gap-3 shadow-xl"
            >
              Begin Journey with Google
            </Button>
            <div className="flex items-center gap-4 py-2">
              <div className="h-[1px] flex-1 bg-umbra-border" />
              <span className="text-[10px] uppercase tracking-[0.3em] text-umbra-muted font-bold">Secure Access</span>
              <div className="h-[1px] flex-1 bg-umbra-border" />
            </div>
          </div>

          <p className="text-[10px] text-umbra-muted tracking-[0.2em] font-bold uppercase py-4 border border-umbra-border inline-block px-6 rounded-full bg-umbra-deep/50">
            Phase: Alpha v1.0 • Privacy Encrypted
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-umbra-black text-slate-200 overflow-hidden font-sans">
      <Toaster theme="dark" position="bottom-center" />
      
      {/* Sidebar Navigation */}
      <aside className="w-64 border-r border-umbra-border flex flex-col p-6 hidden lg:flex">
        <div className="mb-12 flex items-center gap-3">
          <div className="w-8 h-8 bg-umbra-accent rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(99,102,241,0.3)]">
            <Moon size={16} className="text-white" />
          </div>
          <h1 className="text-xl font-semibold tracking-tight text-white font-display">Umbra</h1>
        </div>
        
          <nav className="space-y-1 flex-1">
          <div className="px-3 py-2 text-[10px] font-bold text-umbra-muted uppercase tracking-[0.2em] mb-4">The Path</div>
          <SidebarBtn active={currentView === 'dashboard'} onClick={() => setCurrentView('dashboard')} icon={<LayoutDashboard size={18} />} label="Daily Journey" />
          <SidebarBtn active={currentView === 'history'} onClick={() => setCurrentView('history')} icon={<History size={18} />} label="Shadow Archive" />
          <SidebarBtn 
            active={currentView === 'archetypes'} 
            onClick={() => {
              setCurrentView('archetypes');
              if (archetypes.length === 0) fetchArchetypes();
            }} 
            icon={<Sparkles size={18} />} 
            label="Archetype Map" 
          />
          <SidebarBtn active={currentView === 'progress'} onClick={() => setCurrentView('progress')} icon={<Settings size={18} />} label="Progress Core" />
        </nav>

        <div className="mt-auto p-4 bg-umbra-deep/50 border border-umbra-border rounded-xl">
          <div className="text-[10px] text-umbra-muted uppercase tracking-widest mb-2 font-bold">Current Clarity</div>
          <div className="text-2xl font-serif italic text-umbra-accent">{entries.length} Reflections</div>
          <div className="w-full bg-umbra-border h-1 mt-4 rounded-full overflow-hidden">
            <div className="bg-umbra-accent h-full shadow-[0_0_8px_rgba(99,102,241,0.5)]" style={{ width: `${Math.min(entries.length * 5, 100)}%` }}></div>
          </div>
        </div>

        <button 
          onClick={() => signOut(auth)}
          className="mt-6 flex items-center gap-3 px-3 py-2 text-umbra-muted hover:text-white transition-all text-sm group"
        >
          <LogOut size={16} className="group-hover:translate-x-1 transition-transform" /> Sign Out
        </button>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col overflow-hidden relative">
        <div className="absolute inset-0 subtle-grid opacity-10 pointer-events-none" />
        
        {/* Top Header */}
        <header className="h-16 border-b border-umbra-border flex items-center justify-between px-8 bg-umbra-black/50 backdrop-blur-md z-10">
          <div className="flex items-center gap-6">
            <span className="text-umbra-muted text-sm font-medium">
              {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            </span>
            <span className="px-2.5 py-0.5 bg-umbra-accent/10 text-umbra-accent text-[10px] rounded border border-umbra-accent/20 uppercase tracking-[0.15em] font-bold">
              Phase: Integration
            </span>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <div className="text-xs text-white font-medium">{user.displayName}</div>
              <div className="text-[10px] text-umbra-muted uppercase tracking-tighter">Seeker</div>
            </div>
            <div className="w-8 h-8 rounded-full border border-umbra-border bg-umbra-deep flex items-center justify-center text-[10px] font-bold shadow-inner">
              {user.displayName?.split(' ').map(n => n[0]).join('')}
            </div>
            <Button 
              size="sm" 
              className="lg:hidden bg-transparent border-umbra-border"
              variant="outline"
              onClick={() => {
                setEditingEntryId(null);
                setWritingContent("");
                setCurrentView('writing');
              }}
            >
              <Plus size={16} />
            </Button>
            <Button 
              size="sm" 
              className="lg:hidden bg-transparent border-umbra-border ml-2"
              variant="outline"
              onClick={() => signOut(auth)}
            >
              <LogOut size={16} />
            </Button>
          </div>
        </header>

        {/* First Time Guide Overlay */}
        <AnimatePresence>
          {showGuide && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[100] bg-umbra-black/95 backdrop-blur-sm flex items-center justify-center p-6"
            >
              <div className="max-w-md w-full glass-card p-10 space-y-8 border-umbra-accent/20">
                <div className="flex justify-center">
                  <div className="w-16 h-16 bg-umbra-accent/10 rounded-full flex items-center justify-center border border-umbra-accent/30">
                    <Sparkles className="text-umbra-accent w-8 h-8" />
                  </div>
                </div>
                <div className="text-center space-y-4">
                  <h3 className="text-2xl font-serif italic text-white">Your Umbra Guide</h3>
                  <div className="space-y-4 text-left">
                    <GuideItem icon={<Moon size={14} />} title="Shadow Journey" desc="Use the Daily Journey to confront personalized, AI-generated prompts." />
                    <GuideItem icon={<Plus size={14} />} title="Free Writing" desc="Record any intrusive thoughts or patterns in a new document anytime." />
                    <GuideItem icon={<Sparkles size={14} />} title="AI Insights" desc="Receive deep psychological analysis after every entry you save." />
                    <GuideItem icon={<History size={14} />} title="The Vault" desc="Access and update your historical entries to track growth over time." />
                  </div>
                </div>
                <Button 
                  onClick={dismissGuide}
                  className="w-full bg-white text-black hover:bg-slate-200 rounded-none h-12 font-bold"
                >
                  Enter the Shadows
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Workspace Content */}
        <div className="flex-1 flex overflow-hidden">
          <ScrollArea className="flex-1 p-8 lg:p-12">
            <div className="max-w-4xl mx-auto">
              <AnimatePresence mode="wait">
                {currentView === 'dashboard' && (
                  <motion.div 
                    key="dashboard"
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -15 }}
                    className="space-y-12 pb-12"
                  >
                    <header className="space-y-3">
                      <h2 className="text-5xl font-serif italic text-white tracking-tight">The Silent Mirror</h2>
                      <p className="text-umbra-slate text-lg leading-relaxed max-w-xl">
                        Welcome back to your inner temple. Today we explore the boundaries between who you present and who you truly are.
                      </p>
                    </header>

                    <PromptSection prompt={currentPrompt} onRefresh={refreshPrompt} isLoading={promptLoading} />

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4">
                      <div className="bg-umbra-deep/30 border-l-2 border-umbra-accent p-6 space-y-4">
                        <div className="text-[10px] font-bold uppercase tracking-widest text-umbra-muted">Subconscious Reach</div>
                        <p className="text-sm text-umbra-slate leading-relaxed">
                          Your consistency over the last cycle has allowed for deeper archetype mapping. Continue documenting the "uncomfortable" moments.
                        </p>
                      </div>
                      <div className="flex items-center justify-center">
                        <Button 
                          onClick={() => {
                            setEditingEntryId(null);
                            setWritingContent("");
                            setCurrentView('writing');
                          }}
                          className="bg-white text-black hover:bg-slate-200 rounded-none px-10 h-14 font-medium transition-all shadow-[0_10px_20px_rgba(255,255,255,0.05)]"
                        >
                          Begin Reflection
                        </Button>
                      </div>
                    </div>
                  </motion.div>
                )}

                {currentView === 'writing' && (
                  <motion.div 
                    key="writing"
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -15 }}
                    className="space-y-12 pb-12"
                  >
                    <header className="space-y-6">
                      <div className="flex items-center gap-3 text-umbra-muted">
                        <button onClick={() => {
                          setEditingEntryId(null);
                          setWritingContent("");
                          setCurrentView('dashboard');
                        }} className="text-[10px] uppercase tracking-widest font-bold hover:text-white transition-colors">Discard</button>
                        <div className="h-1 w-1 bg-umbra-border rounded-full" />
                        <span className="text-[10px] uppercase tracking-widest font-bold">{editingEntryId ? 'Modifying Document' : 'New Document'}</span>
                      </div>
                      <h2 className="text-4xl font-serif italic text-white leading-tight">
                        {currentPrompt}
                      </h2>
                    </header>

                    <div className="relative group">
                      <div className="absolute -left-6 top-0 bottom-0 w-[1px] bg-gradient-to-b from-umbra-accent via-umbra-border to-transparent opacity-50" />
                      <Textarea 
                        placeholder="Start your reflection here..."
                        className="min-h-[450px] bg-transparent border-none p-0 text-xl font-serif italic leading-relaxed text-slate-300 placeholder-slate-700 resize-none focus-visible:ring-0"
                        value={writingContent}
                        onChange={(e) => setWritingContent(e.target.value)}
                        autoFocus
                      />
                    </div>

                    <footer className="pt-10 flex items-center justify-between border-t border-umbra-border/30">
                      <Button 
                        disabled={saving || !writingContent.trim()}
                        onClick={saveEntry}
                        className="bg-white text-black hover:bg-slate-200 rounded-none px-10 h-14 font-medium transition-all"
                      >
                        {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : editingEntryId ? "Update Entry" : "Save Reflection"}
                      </Button>
                      <div className="text-umbra-muted text-xs font-serif italic">
                        {writingContent.trim().split(/\s+/).filter(Boolean).length} words written
                      </div>
                    </footer>
                  </motion.div>
                )}

                {currentView === 'history' && (
                  <motion.div 
                    key="history"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-10 pb-12"
                  >
                    <header>
                      <h2 className="text-4xl font-serif italic text-white mb-2">Shadow Archive</h2>
                      <p className="text-umbra-slate leading-relaxed">The chronological record of your subconscious explorations.</p>
                    </header>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {entries.map((entry) => (
                        <EntryCard 
                          key={entry.id} 
                          entry={entry} 
                          onClick={() => {
                            setEditingEntryId(entry.id || null);
                            setWritingContent(entry.content);
                            setCurrentPrompt(entry.promptId || "");
                            setCurrentView('writing');
                          }} 
                        />
                      ))}
                    </div>
                  </motion.div>
                )}

                {currentView === 'insights' && (
                  <motion.div 
                    key="insights"
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    className="space-y-10 pb-12 max-w-2xl mx-auto"
                  >
                    <div className="text-center space-y-4">
                      <div className="inline-flex items-center justify-center w-16 h-16 bg-umbra-accent/10 border border-umbra-accent/20 rounded-full shadow-[0_0_30px_rgba(99,102,241,0.1)]">
                        <Sparkles className="w-8 h-8 text-umbra-accent" />
                      </div>
                      <h2 className="text-3xl font-serif italic text-white">The Analysis</h2>
                      <p className="text-umbra-slate">Reflections from the inner mirror.</p>
                    </div>

                    <div className="bg-umbra-deep/40 border border-umbra-border rounded-xl p-10 min-h-[400px]">
                      {insightsLoading ? (
                        <div className="h-full flex flex-col items-center justify-center space-y-6">
                          <Loader2 className="w-10 h-10 text-umbra-accent animate-spin" />
                          <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-umbra-muted animate-pulse">Scanning Subtext</p>
                        </div>
                      ) : (
                        <div className="space-y-8">
                          <div className="prose prose-invert max-w-none">
                            {insights.split('\n\n').map((para, i) => (
                              <p key={i} className="text-lg leading-relaxed text-slate-300 font-serif italic border-l border-umbra-accent/20 pl-6 py-1">
                                {para}
                              </p>
                            ))}
                          </div>
                          <div className="pt-10 flex justify-center">
                            <Button 
                              onClick={() => setCurrentView('dashboard')} 
                              variant="outline" 
                              className="rounded-none border-umbra-border hover:bg-white hover:text-black py-6 px-10"
                            >
                              Return to Dashboard
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}

                {currentView === 'archetypes' && (
                  <motion.div 
                    key="archetypes"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-10 pb-12"
                  >
                    <header>
                      <h2 className="text-4xl font-serif italic text-white mb-2">Archetype Mapping</h2>
                      <p className="text-umbra-slate leading-relaxed">Your primary subconscious influencers derived from AI analysis of your reflections.</p>
                    </header>
                    <ArchetypeMap archetypes={archetypes} isLoading={archetypesLoading} />
                    {entries.length < 3 && (
                      <p className="text-[10px] text-umbra-muted uppercase tracking-widest text-center pt-8 border-t border-umbra-border/30">
                        Continue writing to refine your map. (Min 3 entries recommended)
                      </p>
                    )}
                  </motion.div>
                )}

                {currentView === 'progress' && (
                  <motion.div 
                    key="progress"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-10 pb-12"
                  >
                    <header>
                      <h2 className="text-4xl font-serif italic text-white mb-2">Progress Core</h2>
                      <p className="text-umbra-slate leading-relaxed">Analytics of your growth journey and consistency across your shadow work.</p>
                    </header>
                    <ProgressCore entries={entries} />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </ScrollArea>

          {/* Guidance Sidebar */}
          <section className="w-80 border-l border-umbra-border bg-umbra-deep p-8 space-y-10 hidden xl:block z-10 overflow-y-auto">
            <div>
              <h3 className="text-[10px] font-bold text-umbra-muted uppercase tracking-[0.2em] mb-6">Guidance</h3>
              <div className="p-6 bg-umbra-accent/5 border border-umbra-accent/10 rounded-xl space-y-4">
                <div className="text-umbra-accent font-serif italic text-lg leading-tight">Shadow Concept: Projective Identification</div>
                <p className="text-xs text-umbra-slate leading-relaxed">
                  When we feel judged by others, it is often our own internal 'Judge' being projected outward. By writing the monologue, you reclaim the power that was cast onto the environment.
                </p>
              </div>
            </div>

            <div className="space-y-6">
              <h3 className="text-[10px] font-bold text-umbra-muted uppercase tracking-[0.2em]">Prompt Nuance</h3>
              <ul className="space-y-6">
                {[
                  "Observe the physical tension in your throat as you recall the voice.",
                  "Does the voice have an age? Is it a child or an authority figure?",
                  "What would happen if you invited this voice to sit for tea?"
                ].map((item, idx) => (
                  <li key={idx} className="flex gap-4">
                    <span className="text-umbra-accent font-mono text-[10px] font-bold">0{idx + 1}</span>
                    <p className="text-xs text-slate-400 leading-relaxed">{item}</p>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-10 border-t border-umbra-border/50">
              <h3 className="text-[10px] font-bold text-umbra-muted uppercase tracking-[0.2em] mb-6">Daily Archetype</h3>
              <div className="aspect-[3/4] rounded-lg border border-umbra-border bg-[#0a0a0c] flex flex-col items-center justify-center p-6 text-center shadow-2xl group transition-all hover:border-umbra-accent/40">
                <div className="text-4xl mb-4 group-hover:scale-110 transition-transform duration-500">◈</div>
                <div className="font-serif italic text-white text-lg">The Hermit</div>
                <div className="text-[10px] text-umbra-muted mt-3 uppercase tracking-widest leading-relaxed">Avoidance of solitude leading to external noise.</div>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

function GuideItem({ icon, title, desc }: { icon: React.ReactNode, title: string, desc: string }) {
  return (
    <div className="flex gap-4">
      <div className="w-8 h-8 rounded bg-umbra-accent/10 flex-shrink-0 flex items-center justify-center text-umbra-accent border border-umbra-accent/20">
        {icon}
      </div>
      <div>
        <div className="text-white text-sm font-bold uppercase tracking-wider">{title}</div>
        <p className="text-xs text-umbra-muted leading-relaxed">{desc}</p>
      </div>
    </div>
  );
}

function SidebarBtn({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) {
  return (
    <button 
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all text-sm group ${
        active 
          ? 'bg-umbra-accent/10 text-white border border-umbra-accent/20' 
          : 'text-umbra-slate hover:text-white hover:bg-white/5 border border-transparent'
      }`}
    >
      <span className={`${active ? 'text-umbra-accent' : 'text-umbra-muted group-hover:text-umbra-slate'} transition-colors`}>{icon}</span>
      <span className="font-medium">{label}</span>
    </button>
  );
}

