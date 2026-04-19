"use client";

import { useState, useEffect, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { 
    History, Target, Calendar, Activity, Zap, ChevronRight, Search, SlidersHorizontal, Trash2,
    Hexagon, Cpu, Database, Satellite, Atom, Radio, Shield 
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { AntiGravityCanvas } from "@/components/ui/particle-effect-for-hero";
import { TacticalBackground3D } from "@/components/ui/tactical-background-3d";

function FloatingObject({ icon: Icon, delay = 0, x = "0%", y = "0%", size = 40, duration = 8, opacity = 0.1 }: { icon: any, delay?: number, x?: string, y?: string, size?: number, duration?: number, opacity?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0 }}
      animate={{ 
        opacity: [opacity, opacity * 3, opacity],
        scale: [1, 1.1, 1],
        rotate: [0, 360],
        x: ["-15px", "15px", "-15px"],
        y: ["-15px", "15px", "-15px"]
      }}
      transition={{ 
        duration, 
        delay, 
        repeat: Infinity, 
        ease: "easeInOut",
      }}
      className="absolute pointer-events-none z-0 text-primary blur-[2px] lg:blur-[4px]"
      style={{ left: x, top: y }}
    >
      <Icon size={size} />
    </motion.div>
  );
}

export default function MissionsPage() {
  const [history, setHistory] = useState<any[]>([]);
  const [mounted, setMounted] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setMounted(true);
    fetchMissions();
  }, []);

  const fetchMissions = async () => {
    try {
        const res = await fetch("/api/missions");
        if (res.ok) {
            const data = await res.json();
            // Map API structure to frontend structure
            const mapped = data.map((m: any) => ({
                id: m._id,
                distance: m.metrics.distance,
                steps: m.metrics.steps,
                time: m.metrics.time,
                points: m.metrics.points,
                date: m.date,
                mode: m.mode
            }));
            setHistory(mapped);
        } else {
            // Fallback to local storage for now if API fails (unauthorized or not set up)
            const saved = JSON.parse(localStorage.getItem('fittrack_history') || '[]');
            setHistory(saved);
        }
    } catch (error) {
        const saved = JSON.parse(localStorage.getItem('fittrack_history') || '[]');
        setHistory(saved);
    } finally {
        setLoading(false);
    }
  };

  const deleteActivity = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm("Are you sure you want to purge this mission record from the archive?")) {
        // For now, we still support local storage purge as well
        const updated = history.filter(item => item.id !== id);
        setHistory(updated);
        localStorage.setItem('fittrack_history', JSON.stringify(updated));
        
        // In a real app, you'd call DELETE /api/missions/[id]
    }
  };

  const backgroundElements = useMemo(() => {
    if (!mounted) return [];
    const icons = [Hexagon, Cpu, Database, Atom, Satellite, Shield, Zap, Target];
    return Array.from({ length: 20 }).map((_, i) => ({
        icon: icons[i % icons.length],
        x: `${Math.random() * 100}%`,
        y: `${Math.random() * 100}%`,
        size: 30 + Math.random() * 80,
        delay: Math.random() * 10,
        duration: 10 + Math.random() * 20,
        opacity: 0.03 + Math.random() * 0.05
    }));
  }, [mounted]);

  return (
    <div className="p-4 md:p-8 lg:p-12 space-y-16 min-h-screen text-white relative overflow-hidden bg-[#020202]">
      <TacticalBackground3D theme="blue" intensity="high" />

      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 space-y-16"
      >
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-10">
            <motion.div
               initial={{ x: -50, opacity: 0 }}
               animate={{ x: 0, opacity: 1 }}
               transition={{ duration: 1 }}
            >
               <h1 className="text-6xl md:text-8xl font-black tracking-tighter italic holographic-text uppercase truncate">MISSION ARCHIVE</h1>
               <div className="flex items-center gap-6 mt-4">
                  <div className="h-[2px] w-16 bg-primary/40" />
                  <p className="text-white/40 font-mono text-[10px] tracking-[0.5em] uppercase font-black">
                     Historical Expansion Logs Verified
                  </p>
               </div>
            </motion.div>

            <div className="flex items-center gap-6 w-full md:w-auto">
                <div className="relative flex-1 md:w-96 group">
                    <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-white/20 group-hover:text-primary transition-colors" size={20} />
                    <Input 
                        placeholder="SCAN PROTOCOL ID..." 
                        className="h-16 pl-14 glass-3d border-white/10 bg-black/60 focus-visible:ring-primary font-black italic text-sm tracking-[0.1em] rounded-2xl uppercase"
                    />
                </div>
                <motion.div whileHover={{ scale: 1.1, rotate: 15 }} whileTap={{ scale: 0.9 }}>
                    <Button variant="outline" className="h-16 w-16 glass-3d border-white/10 bg-black/60 rounded-2xl flex items-center justify-center hover:border-primary/50 transition-all">
                        <SlidersHorizontal size={24} className="text-white/60 group-hover:text-primary" />
                    </Button>
                </motion.div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            <StatCard label="Sequences" value={history.length.toString()} icon={Target} sub="SYNCED" i={0} />
            <StatCard label="Displacement" value={`${history.reduce((a, c) => a + parseFloat(c.distance), 0).toFixed(1)}km`} icon={Activity} sub="MAGNITUDE" i={1} />
            <StatCard label="Rewards" value={history.reduce((a, c) => a + c.points, 0).toLocaleString()} icon={Zap} sub="XP CREDITS" i={2} />
          </div>

          <Card className="glass-3d bg-black/40 border-white/5 overflow-hidden shadow-2xl backdrop-blur-3xl">
            <CardHeader className="p-10 border-b border-white/5 bg-white/[0.01]">
               <div className="flex justify-between items-center">
                  <div className="space-y-2">
                    <CardTitle className="text-3xl font-black italic tracking-tighter holographic-text uppercase">TELEMETRY TIMELINE</CardTitle>
                    <CardDescription className="text-white/20 uppercase text-[10px] tracking-[0.5em] font-black">Mission Lifecycle Sequence Delta</CardDescription>
                  </div>
                  <History size={24} className="text-primary opacity-50 animate-pulse" />
               </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-white/5">
                {history.length === 0 ? (
                    <div className="text-center py-40 text-white/5">
                        <History className="mx-auto mb-10 opacity-10 animate-float" size={120} />
                        <p className="font-mono tracking-[0.8em] uppercase text-[10px] font-black italic">Archive Zero: Data Integrity Locked</p>
                    </div>
                ) : (
                    history.map((session, index) => (
                        <motion.div 
                            initial={{ opacity: 0, x: -30 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.05 }}
                            key={session.id} 
                            className="group flex flex-col lg:flex-row items-start lg:items-center gap-10 p-10 hover:bg-primary/[0.04] transition-all cursor-pointer relative overflow-hidden border-white/5"
                        >
                            <div className="absolute inset-0 scanline opacity-0 group-hover:opacity-[0.05] pointer-events-none" />
                            
                            <div className="flex items-center gap-8 flex-1 relative z-10">
                                 <div className="w-20 h-20 rounded-[2rem] bg-white/5 flex items-center justify-center text-primary group-hover:scale-110 group-hover:rotate-[15deg] transition-all duration-700 shadow-[0_0_30px_rgba(66,133,244,0.1)] border border-white/5 relative overflow-hidden">
                                    <Zap size={32} />
                                    <div className="absolute inset-0 scanline opacity-0 group-hover:opacity-40" />
                                 </div>
                                 <div className="space-y-2">
                                    <h3 className="text-3xl font-black italic tracking-tighter group-hover:text-primary transition-colors uppercase leading-none">Sync Protocol #{history.length - index}</h3>
                                    <div className="flex flex-wrap items-center gap-6 text-[11px] text-white/30 font-mono uppercase tracking-widest font-black">
                                        <span className="flex items-center gap-2.5"><Calendar size={14} className="text-primary/60" /> {session.date}</span>
                                        <div className="w-1.5 h-1.5 rounded-full bg-primary/40" />
                                        <span>Node ID: {session.id.toString().slice(-8)}</span>
                                        <div className="w-1.5 h-1.5 rounded-full bg-primary/40" />
                                        <span className="text-primary/80 italic">Verified Logs</span>
                                    </div>
                                 </div>
                            </div>

                            <div className="grid grid-cols-2 lg:grid-cols-3 gap-10 lg:gap-20 w-full lg:w-auto bg-black/40 p-10 rounded-[2.5rem] border border-white/5 relative z-10">
                                <SmallStat label="RANGE" value={`${session.distance}KM`} />
                                <SmallStat label="MAGS" value={session.steps.toLocaleString()} />
                                <SmallStat label="SYNC TIME" value={session.time} className="hidden lg:flex" />
                            </div>

                            <div className="flex items-center gap-8 w-full lg:w-auto justify-between lg:justify-end border-t lg:border-t-0 border-white/10 pt-8 lg:pt-0 relative z-10">
                                <div className="text-right">
                                    <p className="text-[10px] uppercase tracking-[0.4em] text-primary/60 font-black mb-1 italic">CREDITS</p>
                                    <p className="text-4xl font-black font-mono italic text-primary drop-shadow-[0_0_15px_rgba(66,133,244,0.5)]">+{session.points}</p>
                                </div>
                                <div className="flex items-center gap-6">
                                    <motion.button 
                                        whileHover={{ scale: 1.2, rotate: 10 }}
                                        whileTap={{ scale: 0.9 }}
                                        onClick={(e) => deleteActivity(session.id, e)}
                                        className="p-4 text-white/10 hover:text-red-500 hover:bg-red-500/10 rounded-[1.2rem] transition-all border border-transparent hover:border-red-500/20"
                                        title="PURGE ARCHIVE"
                                    >
                                        <Trash2 size={24} />
                                    </motion.button>
                                    <ChevronRight className="text-white/20 group-hover:text-primary transition-colors group-hover:translate-x-4 duration-700" size={28} />
                                </div>
                            </div>
                        </motion.div>
                    ))
                )}
              </div>
            </CardContent>
          </Card>
      </motion.div>
    </div>
  );
}

function StatCard({ label, value, icon: Icon, sub, i }: any) {
    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1, type: "spring" }}
            whileHover={{ y: -10 }}
        >
            <Card className="glass-3d bg-black/40 border-white/5 overflow-hidden relative group h-44 flex items-center hover:border-primary/50 transition-all duration-700 shadow-xl backdrop-blur-3xl">
                <div className="absolute -top-16 -right-16 w-48 h-48 bg-primary/10 rounded-full blur-[100px] group-hover:bg-primary/20 transition-all duration-1000" />
                <CardContent className="p-10 w-full relative z-10">
                    <div className="flex items-center gap-10">
                        <div className="p-5 rounded-[1.8rem] bg-white/5 text-primary group-hover:scale-125 group-hover:rotate-[15deg] transition-all duration-700 shadow-[0_0_30px_rgba(66,133,244,0.1)] border border-white/5 relative overflow-hidden">
                            <Icon size={36} />
                            <div className="absolute inset-0 scanline opacity-0 group-hover:opacity-30" />
                        </div>
                        <div className="space-y-1">
                            <p className="text-[11px] uppercase tracking-[0.5em] text-white/30 mb-2 font-black italic">{label}</p>
                            <div className="flex items-baseline gap-4">
                                <p className="text-5xl font-black italic tracking-tighter group-hover:text-primary transition-colors uppercase leading-none">{value}</p>
                                <p className="text-[10px] text-primary/60 font-mono font-black italic tracking-tighter uppercase">{sub}</p>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </motion.div>
    )
}

function SmallStat({ label, value, className }: any) {
    return (
        <div className={cn("flex flex-col gap-2", className)}>
            <span className="text-[10px] uppercase tracking-[0.4em] text-white/30 font-black italic leading-none">{label}</span>
            <span className="font-black font-mono text-xl md:text-2xl italic tracking-tighter text-white/90 leading-none">{value}</span>
        </div>
    )
}
