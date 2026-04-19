"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Trophy, Medal, Crown, TrendingUp, User, Hexagon, Cpu, Database, Satellite, Atom, Radio, Shield, Zap, Target, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect, useMemo } from "react";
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

export default function LeaderboardPage() {
  const [mounted, setMounted] = useState(false);
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setMounted(true);
    fetchLeaderboard();
  }, []);

  const fetchLeaderboard = async () => {
    try {
        const res = await fetch("/api/leaderboard");
        if (res.ok) {
            const data = await res.json();
            setLeaderboard(data);
        } else {
            // Static fallback for dev/demo
            setLeaderboard([
                { id: "1", name: "Alex Rivers", points: 12450, distance: "85.4km", territories: 12, rank: 1 },
                { id: "2", name: "Sarah Chen", points: 11200, distance: "72.1km", territories: 9, rank: 2 },
                { id: "3", name: "Marcus Thorne", points: 9800, distance: "65.8km", territories: 7, rank: 3 },
                { id: "4", name: "Elena Volkov", points: 8500, distance: "58.2km", territories: 6, rank: 4 },
                { id: "5", name: "Jordan Smith", points: 7200, distance: "45.9km", territories: 5, rank: 5 },
                { id: "6", name: "Keiko Tanaka", points: 6800, distance: "42.1km", territories: 4, rank: 6 },
            ]);
        }
    } catch (e) {
        console.error("Leaderboard fetch failed", e);
    } finally {
        setLoading(false);
    }
  };

  const backgroundElements = useMemo(() => {
    if (!mounted) return [];
    const icons = [Hexagon, Cpu, Database, Atom, Satellite, Shield, Zap, Target, Trophy, Medal, Crown];
    return Array.from({ length: 25 }).map((_, i) => ({
        icon: icons[i % icons.length],
        x: `${Math.random() * 100}%`,
        y: `${Math.random() * 100}%`,
        size: 30 + Math.random() * 70,
        delay: Math.random() * 10,
        duration: 12 + Math.random() * 15,
        opacity: 0.03 + Math.random() * 0.04
    }));
  }, [mounted]);

  return (
    <div className="p-4 md:p-8 lg:p-12 space-y-16 min-h-screen text-white relative overflow-hidden bg-[#020202]">
      <TacticalBackground3D theme="pink" intensity="high" />

      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 space-y-16"
      >
          <div className="flex flex-col gap-4">
            <motion.div
               initial={{ x: -50, opacity: 0 }}
               animate={{ x: 0, opacity: 1 }}
               transition={{ duration: 1, ease: "easeOut" }}
            >
               <h1 className="text-6xl md:text-8xl font-black tracking-tighter italic holographic-text uppercase">GLOBAL DOMINANCE</h1>
               <div className="flex items-center gap-6 mt-4">
                  <div className="h-[2px] w-16 bg-primary/40" />
                  <p className="text-white/40 font-mono text-[10px] tracking-[0.5em] uppercase font-black">
                     Tier Alpha Territory Leaders
                  </p>
               </div>
            </motion.div>
          </div>

          {loading ? (
              <div className="h-96 flex flex-col items-center justify-center space-y-4">
                  <Loader2 size={48} className="text-primary animate-spin" />
                  <p className="text-[10px] font-mono tracking-[0.4em] uppercase text-white/30 font-black">Syncing Global Data Matrix...</p>
              </div>
          ) : (
              <>
                {/* Top 3 Podium Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-12 pt-10">
                  {leaderboard.slice(0, 3).map((user, idx) => (
                    <motion.div
                      key={user.id}
                      initial={{ opacity: 0, y: 50, rotateX: 20 }}
                      animate={{ opacity: 1, y: 0, rotateX: 0 }}
                      transition={{ delay: idx * 0.15, duration: 1, type: "spring" }}
                      whileHover={{ y: -15, scale: 1.02 }}
                      className="preserve-3d"
                    >
                      <Card className="glass-3d bg-black/40 border-white/5 relative overflow-hidden group hover:border-primary/50 transition-all duration-700 h-80 p-10 flex flex-col justify-between shadow-2xl backdrop-blur-3xl">
                        {/* Decorative Icon Watermark */}
                        <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-all duration-1000 group-hover:scale-125 rotate-12">
                           {idx === 0 && <Crown size={140} className="text-yellow-400" />}
                           {idx === 1 && <Medal size={140} className="text-gray-400" />}
                           {idx === 2 && <Medal size={140} className="text-orange-600" />}
                        </div>
                        
                        <div className="relative z-10 space-y-4">
                           <div className="flex items-center gap-6">
                              <div className={cn(
                                 "text-7xl font-black italic tracking-tighter transition-all opacity-20 group-hover:opacity-40",
                                 idx === 0 ? "text-yellow-400" : idx === 1 ? "text-gray-400" : "text-orange-600"
                              )}>#{user.rank}</div>
                              <div className="space-y-1">
                                 <h2 className="text-3xl font-black italic tracking-tighter truncate uppercase holographic-text">{user.name}</h2>
                                 <p className="text-[10px] font-mono tracking-[0.4em] uppercase text-white/30 italic font-black">Elite Operative</p>
                              </div>
                           </div>
                        </div>

                        <div className="grid grid-cols-2 gap-8 relative z-10 pt-8 border-t border-white/5">
                           <div className="space-y-1">
                              <p className="text-[9px] uppercase text-primary/60 tracking-[0.4em] font-black italic">XP CREDITS</p>
                              <p className="text-3xl font-black font-mono italic text-white drop-shadow-[0_0_15px_rgba(66,133,244,0.4)]">{user.points.toLocaleString()}</p>
                           </div>
                           <div className="space-y-1">
                              <p className="text-[9px] uppercase text-pink-500/60 tracking-[0.4em] font-black italic">DOMAINS</p>
                              <p className="text-3xl font-black font-mono italic text-pink-500 drop-shadow-[0_0_15px_rgba(236,72,153,0.3)]">{user.territories}</p>
                           </div>
                        </div>
                        
                        <div className="absolute inset-x-0 bottom-0 h-1 bg-primary/20" />
                        <div className="absolute inset-0 scanline opacity-0 group-hover:opacity-[0.03] pointer-events-none" />
                      </Card>
                    </motion.div>
                  ))}
                </div>

                {/* Tactical Table Rankings */}
                <Card className="glass-3d bg-black/40 border-white/5 overflow-hidden shadow-2xl backdrop-blur-3xl">
                  <CardHeader className="p-10 border-b border-white/5 relative bg-white/[0.01]">
                     <div className="flex flex-col md:flex-row justify-between items-center gap-10">
                        <div className="space-y-2">
                          <CardTitle className="text-3xl font-black italic tracking-tighter holographic-text">TACTICAL SEQUENCE 09</CardTitle>
                          <CardDescription className="text-white/20 uppercase text-[10px] tracking-[0.5em] font-black">Live Deployment Matrix</CardDescription>
                        </div>
                        <div className="flex gap-4 p-1 rounded-[1.5rem] border border-white/10 bg-black/60">
                           <button className="px-10 py-3 text-[10px] font-black italic uppercase tracking-[0.3em] text-primary bg-primary/10 rounded-2xl transition-all shadow-[0_0_15px_rgba(66,133,244,0.2)]">Sector</button>
                           <button className="px-10 py-3 text-[10px] font-black italic uppercase tracking-[0.3em] text-white/30 hover:text-white transition-all">Global</button>
                        </div>
                     </div>
                  </CardHeader>
                  <CardContent className="p-0">
                    <div className="overflow-x-auto scrollbar-hide">
                      <table className="w-full text-left font-mono">
                        <thead>
                          <tr className="border-b border-white/10 text-[10px] uppercase tracking-[0.5em] text-white/20 font-black italic">
                            <th className="px-10 py-10">RANK</th>
                            <th className="px-10 py-10">OPERATIVE ID</th>
                            <th className="px-10 py-10 text-right">VELOCITY</th>
                            <th className="px-10 py-10 text-right">ZONES</th>
                            <th className="px-10 py-10 text-right">TOTAL XP</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                          {leaderboard.map((user, i) => (
                            <motion.tr 
                              initial={{ opacity: 0, x: -30 }}
                              whileInView={{ opacity: 1, x: 0 }}
                              transition={{ delay: i * 0.05 }}
                              key={user.id} 
                              className="group hover:bg-primary/[0.05] transition-all cursor-crosshair relative border-white/5"
                            >
                              <td className="px-10 py-10">
                                <div className={cn(
                                  "w-12 h-12 rounded-2xl flex items-center justify-center font-black italic text-xl shadow-2xl transition-all group-hover:scale-110",
                                  user.rank === 1 ? "bg-yellow-500/10 text-yellow-400 border border-yellow-500/20 shadow-[0_0_20px_rgba(234,179,8,0.2)]" :
                                  user.rank === 2 ? "bg-gray-400/10 text-gray-300 border border-gray-400/20" :
                                  user.rank === 3 ? "bg-orange-600/10 text-orange-600 border border-orange-600/20" :
                                  "bg-white/5 text-white/30 border border-white/5"
                                )}>
                                  {user.rank}
                                </div>
                              </td>
                              <td className="px-10 py-10">
                                <div className="flex items-center gap-6">
                                  <div className="w-14 h-14 rounded-[1.5rem] bg-white/5 flex items-center justify-center relative overflow-hidden border border-white/5 group-hover:border-primary/40 transition-all duration-700">
                                     <User size={28} className="text-white/20 group-hover:text-primary transition-colors duration-500" />
                                     <div className="absolute inset-0 scanline opacity-0 group-hover:opacity-30" />
                                  </div>
                                  <div className="space-y-1">
                                    <span className="text-xl font-black italic tracking-tighter group-hover:text-primary transition-colors uppercase leading-none">{user.name}</span>
                                    <div className="flex items-center gap-2">
                                       <span className="text-[10px] uppercase tracking-[0.2em] text-white/20 font-black">Verified Operative</span>
                                       <div className="w-1 h-1 rounded-full bg-green-500 animate-pulse" />
                                    </div>
                                  </div>
                                </div>
                              </td>
                              <td className="px-10 py-10 text-right font-black italic text-white/60 tracking-tighter text-lg">{user.distance}</td>
                              <td className="px-10 py-10 text-right font-black italic text-pink-500 tracking-tighter text-lg">{user.territories}</td>
                              <td className="px-10 py-10 text-right font-black italic text-primary tracking-tighter text-2xl drop-shadow-[0_0_10px_rgba(66,133,244,0.4)] group-hover:text-white transition-colors">{user.points.toLocaleString()}</td>
                            </motion.tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </CardContent>
                </Card>
              </>
          )}
          
          {/* Tactical Bottom Stats */}
          <div className="flex flex-col md:flex-row gap-10 pb-12">
              <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} className="flex-1">
                  <Card className="glass-3d bg-black/40 border-white/5 p-10 flex items-center gap-10 group hover:border-primary/40 transition-all backdrop-blur-3xl shadow-xl">
                     <div className="p-5 rounded-3xl bg-white/5 text-primary group-hover:scale-110 group-hover:rotate-[15deg] transition-all duration-500 border border-white/5">
                        <TrendingUp size={40} />
                     </div>
                     <div className="space-y-1">
                        <p className="text-[10px] uppercase tracking-[0.5em] text-white/20 font-black italic">GLOBAL XP VELOCITY</p>
                        <p className="text-4xl font-black italic tracking-tighter text-white group-hover:text-primary transition-colors">+12.4% THIS WINDOW</p>
                     </div>
                  </Card>
              </motion.div>

              <motion.div initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} className="flex-1">
                  <Card className="glass-3d bg-black/40 border-white/5 p-10 flex items-center gap-10 group hover:border-pink-500/40 transition-all backdrop-blur-3xl shadow-xl">
                     <div className="p-5 rounded-3xl bg-white/5 text-pink-500 group-hover:scale-110 group-hover:rotate-[-15deg] transition-all duration-500 border border-white/5">
                        <Trophy size={40} />
                     </div>
                     <div className="space-y-1">
                        <p className="text-[10px] uppercase tracking-[0.5em] text-white/20 font-black italic">ACTIVE SYMBOLS SYNCED</p>
                        <p className="text-4xl font-black italic tracking-tighter text-white group-hover:text-pink-500 transition-colors">4,821 HANDSHAKES</p>
                     </div>
                  </Card>
              </motion.div>
          </div>
      </motion.div>
    </div>
  );
}
