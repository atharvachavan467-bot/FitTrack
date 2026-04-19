"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { User as UserIcon, Trophy, Activity, Award, Shield, Zap, Target, Hexagon, Cpu, Database, Satellite, Atom, Radio } from "lucide-react";
import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Save, Edit3, Fingerprint, Binary, Dna } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { AntiGravityCanvas } from "@/components/ui/particle-effect-for-hero";
import { TacticalBackground3D } from "@/components/ui/tactical-background-3d";
import { useSession } from "next-auth/react";
import { toast } from "@/hooks/use-toast";

// --- REUSABLE TACTICAL COMPONENTS ---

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

export default function ProfilePage() {
  const { data: session } = useSession();
  const [history, setHistory] = useState<any[]>([]);
  const [userData, setUserData] = useState<any>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Form states for the modal
  const [editName, setEditName] = useState("");
  const [editBio, setEditBio] = useState("");

  useEffect(() => {
    setMounted(true);
    fetchProfileData();
    fetchMissionHistory();
  }, []);

  const fetchProfileData = async () => {
    try {
        const res = await fetch("/api/profile");
        if (res.ok) {
            const data = await res.json();
            setUserData(data);
            setEditName(data.username);
            setEditBio(data.bio);
        } else {
            // Fallback for local dev/unauthed
            const savedUser = localStorage.getItem('fittrack_username') || "Viper Explorer";
            const savedBio = localStorage.getItem('fittrack_bio') || "Walking the edges of the digital world.";
            setUserData({ username: savedUser, bio: savedBio, stats: { totalDistance: 0, totalPoints: 0, totalMissions: 0 } });
            setEditName(savedUser);
            setEditBio(savedBio);
        }
    } catch (e) {
        console.error("Profile fetch error", e);
    }
  };

  const fetchMissionHistory = async () => {
    try {
        const res = await fetch("/api/missions");
        if (res.ok) {
            const data = await res.json();
            setHistory(data.map((m: any) => ({
                id: m._id,
                distance: m.metrics.distance,
                steps: m.metrics.steps,
                points: m.metrics.points,
                date: m.date,
                mode: m.mode || 'WALK'
            })));
        } else {
            const savedHistory = JSON.parse(localStorage.getItem('fittrack_history') || '[]');
            setHistory(savedHistory);
        }
    } catch (e) {
        const savedHistory = JSON.parse(localStorage.getItem('fittrack_history') || '[]');
        setHistory(savedHistory);
    }
  };

  const handleSave = async () => {
    try {
        const res = await fetch("/api/profile", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username: editName, bio: editBio })
        });
        
        if (res.ok) {
            const updated = await res.json();
            setUserData(updated);
            toast({ title: "IDENTITY SYNCED", description: "Global node parameters updated." });
        } else {
            localStorage.setItem('fittrack_username', editName);
            localStorage.setItem('fittrack_bio', editBio);
            setUserData(prev => ({ ...prev, username: editName, bio: editBio }));
        }
    } catch (e) {
        localStorage.setItem('fittrack_username', editName);
        localStorage.setItem('fittrack_bio', editBio);
        setUserData(prev => ({ ...prev, username: editName, bio: editBio }));
    }
    setIsEditing(false);
  };

  const backgroundElements = useMemo(() => {
    if (!mounted) return [];
    const icons = [Hexagon, Cpu, Database, Atom, Satellite, Shield, Zap, Target, Fingerprint, Binary, Dna];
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

  const stats = [
    { label: "Total Distance", value: `${(userData?.stats?.totalDistance || history.reduce((acc, curr) => acc + parseFloat(curr.distance), 0)).toFixed(1)} km`, icon: Activity, color: "text-[#4285F4]" },
    { label: "Sessions", value: (userData?.stats?.totalMissions || history.length).toString(), icon: Target, color: "text-pink-500" },
    { label: "Global Rank", value: "#1,242", icon: Trophy, color: "text-yellow-500" },
    { label: "Total Points", value: (userData?.stats?.totalPoints || history.reduce((acc, curr) => acc + curr.points, 0)).toLocaleString(), icon: Zap, color: "text-orange-400" },
  ];

  const badges = [
    { name: "First Mile", icon: Shield, description: "Completed your first 1km track." },
    { name: "Urban Conqueror", icon: Award, description: "Claimed 10 territories in a city area." },
    { name: "Weekend Warrior", icon: Activity, description: "Logged tracks 4 weekends in a row." },
    { name: "Pathfinder", icon: Target, description: "Discovered a new zone first." },
  ];

  return (
    <div className="p-4 md:p-8 lg:p-12 space-y-12 min-h-screen text-white relative overflow-hidden bg-[#020202]">
      <TacticalBackground3D theme="purple" intensity="medium" />

      <AnimatePresence>
        {isEditing && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 bg-black/90 backdrop-blur-xl"
                    onClick={() => setIsEditing(false)}
                />
                <motion.div 
                    initial={{ scale: 0.8, opacity: 0, rotateY: 30 }}
                    animate={{ scale: 1, opacity: 1, rotateY: 0 }}
                    exit={{ scale: 0.8, opacity: 0, rotateY: -30 }}
                    className="relative w-full max-w-md glass-3d rounded-[3rem] p-10 border-white/10 shadow-2xl"
                >
                    <div className="flex justify-between items-center mb-8">
                        <h2 className="text-3xl font-black italic tracking-tighter holographic-text">UPDATE IDENTITY</h2>
                        <button onClick={() => setIsEditing(false)} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                            <X size={24} className="text-white/40" />
                        </button>
                    </div>

                    <div className="space-y-8">
                        <div className="space-y-3">
                            <label className="text-[10px] uppercase tracking-[0.4em] text-white/40 font-black">Digital Handler</label>
                            <input 
                                type="text"
                                value={editName}
                                onChange={(e) => setEditName(e.target.value)}
                                className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 focus:outline-none focus:border-primary transition-all font-mono"
                                placeholder="..."
                            />
                        </div>

                        <div className="space-y-3">
                            <label className="text-[10px] uppercase tracking-[0.4em] text-white/40 font-black">Bio Telemetry</label>
                            <textarea 
                                value={editBio}
                                onChange={(e) => setEditBio(e.target.value)}
                                rows={3}
                                className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 focus:outline-none focus:border-primary transition-all resize-none font-mono text-sm"
                                placeholder="..."
                            />
                        </div>

                        <Button 
                            onClick={handleSave}
                            className="w-full h-16 bg-primary hover:bg-blue-600 rounded-2xl font-black text-lg italic tracking-tighter shadow-2xl transition-all active:scale-95"
                        >
                            <Save size={20} className="mr-2" />
                            CONFIRM IDENTITY
                        </Button>
                    </div>
                </motion.div>
            </div>
        )}
      </AnimatePresence>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 space-y-12"
      >
          {/* Hero Header Section */}
          <section className="flex flex-col lg:flex-row items-center gap-12 pt-8">
            <motion.div 
              whileHover={{ rotateY: 15, rotateX: -10, scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="relative group cursor-pointer preserve-3d"
            >
              <div className="w-48 h-48 rounded-[3rem] glass-3d p-1 shadow-[0_0_50px_rgba(66,133,244,0.3)] group-hover:shadow-primary/50 transition-all duration-700">
                 <div className="w-full h-full bg-[#050505]/60 rounded-[2.8rem] flex items-center justify-center relative overflow-hidden backdrop-blur-3xl">
                    <UserIcon size={90} className="text-white/20 group-hover:text-primary transition-colors duration-500" />
                    <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-primary/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    <div className="absolute inset-0 scanline opacity-0 group-hover:opacity-10" />
                 </div>
              </div>
              <motion.div 
                animate={{ scale: [1, 1.2, 1], rotate: [0, 90, 0] }}
                transition={{ repeat: Infinity, duration: 6 }}
                className="absolute -bottom-4 -right-4 bg-primary rounded-3xl p-4 border-8 border-[#020202] shadow-2xl z-20"
              >
                 <Zap size={24} className="text-white" />
              </motion.div>
            </motion.div>

            <div className="text-center lg:text-left flex-1 space-y-8">
              <div className="space-y-2">
                <motion.h1 
                   className="text-6xl md:text-8xl font-black tracking-tighter italic holographic-text uppercase"
                >
                  {userData?.username || "SYNCING..."}
                </motion.h1>
                <div className="flex items-center justify-center lg:justify-start gap-4">
                   <div className="h-px w-12 bg-primary/40" />
                   <p className="text-primary font-mono tracking-[0.4em] text-[10px] font-black uppercase">
                      Level {userData?.level || 44} Commander Verified
                   </p>
                   <div className="h-px w-12 bg-primary/40" />
                </div>
              </div>
              
              <p className="text-xl text-white/50 italic max-w-2xl font-medium">"{userData?.bio || "Node handshake initiated..."}"</p>
              
              <div className="flex flex-wrap justify-center lg:justify-start gap-6 pt-4">
                <StatPill label="Protocol" value="Active Integration" />
                <StatPill label="Zone" value="IIIT LUCKNOW" icon={Activity} />
                <Button 
                    variant="outline" 
                    onClick={() => {
                        setEditName(userData?.username || "");
                        setEditBio(userData?.bio || "");
                        setIsEditing(true);
                    }} 
                    className="bg-white/5 border-white/10 hover:border-primary/50 text-white font-black italic tracking-tighter transition-all rounded-2xl h-14 px-10 group"
                >
                    <Edit3 className="mr-3 h-5 w-5 group-hover:text-primary transition-colors" />
                    UPDATE DATA LINK
                </Button>
              </div>
            </div>
          </section>

          {/* Analytics Grid */}
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                whileHover={{ y: -10 }}
              >
                <Card className="glass-3d bg-white/[0.03] border-white/5 hover:border-primary/40 transition-all duration-500 overflow-hidden group">
                  <CardContent className="p-8">
                    <div className="flex flex-col gap-8">
                      <div className={cn("p-5 rounded-3xl bg-white/5 w-fit group-hover:scale-110 group-hover:rotate-12 transition-all duration-500", stat.color)}>
                         <stat.icon size={36} />
                      </div>
                      <div className="space-y-1">
                         <p className="text-[10px] uppercase text-white/30 tracking-[0.5em] font-black">{stat.label}</p>
                         <p className="text-4xl font-black font-mono italic tracking-tighter group-hover:text-primary transition-colors">{stat.value}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            {/* Memory Grid (Mission History) */}
            <motion.div 
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              className="lg:col-span-2"
            >
                <Card className="glass-3d bg-white/[0.02] border-white/5 h-full overflow-hidden">
                  <CardHeader className="p-10 border-b border-white/5 bg-white/[0.01]">
                    <div className="flex justify-between items-center">
                       <div className="space-y-1">
                          <CardTitle className="text-3xl font-black italic tracking-tighter holographic-text">TELEMETRY LOGS</CardTitle>
                          <CardDescription className="text-white/20 uppercase text-[9px] tracking-[0.5em] font-black">Mission Archive Sequence</CardDescription>
                       </div>
                       <div className="h-10 w-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
                          <Activity size={20} className="animate-pulse" />
                       </div>
                    </div>
                  </CardHeader>
                  <CardContent className="p-8 space-y-6 max-h-[600px] overflow-y-auto scrollbar-hide">
                    {history.length === 0 ? (
                        <div className="text-center py-32 text-white/5">
                            <Binary className="mx-auto mb-8 opacity-20 animate-pulse" size={80} />
                            <p className="font-mono text-xs tracking-[0.5em] uppercase font-black">No telemetry data detected</p>
                        </div>
                    ) : (
                        history.map((session, i) => (
                          <motion.div 
                            initial={{ opacity: 0, x: -20 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            transition={{ delay: i * 0.05 }}
                            key={session.id} 
                            className="flex items-center gap-6 p-8 rounded-[2.5rem] border border-white/5 bg-white/[0.01] hover:bg-white/[0.04] hover:border-primary/30 transition-all group relative overflow-hidden"
                          >
                            <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                            <div className="w-16 h-16 rounded-[1.5rem] bg-white/5 flex items-center justify-center text-primary group-hover:scale-110 transition-all duration-500 relative z-10 border border-white/5">
                               <Target size={28} />
                               <div className="absolute inset-0 scanline opacity-0 group-hover:opacity-40" />
                            </div>
                            <div className="flex-1 space-y-1 relative z-10">
                               <p className="font-black italic text-xl tracking-tighter group-hover:text-primary transition-colors uppercase">Sector Claim {session.id.toString().slice(-6)}</p>
                               <p className="text-[10px] text-white/30 font-mono uppercase tracking-[0.3em] font-black">{session.distance}KM • {session.steps} STEPS • {session.mode || 'TACTICAL WALK'}</p>
                            </div>
                            <div className="text-right relative z-10">
                                <p className="text-3xl font-black font-mono italic text-primary drop-shadow-[0_0_15px_rgba(66,133,244,0.3)]">+{session.points}</p>
                                <p className="text-[9px] text-white/20 font-mono uppercase tracking-widest">{session.date}</p>
                            </div>
                          </motion.div>
                        ))
                    )}
                  </CardContent>
                </Card>
            </motion.div>

            {/* Tactical Badges */}
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
            >
                <Card className="glass-3d bg-white/[0.02] border-white/5 h-full overflow-hidden">
                  <CardHeader className="p-10 border-b border-white/5 bg-white/[0.01]">
                    <div className="flex justify-between items-center">
                       <div className="space-y-1">
                          <CardTitle className="text-3xl font-black italic tracking-tighter holographic-text">ACCOLADES</CardTitle>
                          <CardDescription className="text-white/20 uppercase text-[9px] tracking-[0.5em] font-black">Tactical Achievement Sync</CardDescription>
                       </div>
                       <Award size={24} className="text-primary opacity-50" />
                    </div>
                  </CardHeader>
                  <CardContent className="p-10">
                    <div className="grid grid-cols-1 gap-8">
                      {badges.map((badge, i) => (
                        <motion.div 
                          initial={{ opacity: 0, y: 20 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          transition={{ delay: i * 0.1 }}
                          key={badge.name} 
                          className="p-8 rounded-[2.5rem] border border-white/5 bg-white/[0.01] flex items-center gap-8 group hover:border-primary/40 transition-all hover:bg-white/[0.04] relative overflow-hidden"
                        >
                           <div className="w-16 h-16 rounded-[1.8rem] bg-white/5 flex items-center justify-center text-primary group-hover:scale-125 group-hover:rotate-[15deg] transition-all duration-700 shadow-[0_0_30px_rgba(66,133,244,0.1)] border border-white/5 relative z-10">
                              <badge.icon size={30} />
                           </div>
                           <div className="flex-1 space-y-1 text-left relative z-10">
                             <p className="font-black italic tracking-tighter text-white group-hover:text-primary transition-colors uppercase text-base">{badge.name}</p>
                             <p className="text-[10px] text-white/40 font-mono leading-tight font-medium tracking-tight">{badge.description}</p>
                           </div>
                           <div className="absolute top-4 left-4 text-[7px] font-mono text-white/10 uppercase tracking-[0.3em]">ACCOLADE V.{i+1}</div>
                        </motion.div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
            </motion.div>
          </div>
      </motion.div>
    </div>
  );
}

function StatPill({ label, value, icon: Icon }: { label: string, value: string, icon?: any }) {
  return (
    <div className="flex items-center gap-4 px-6 py-3 rounded-2xl glass-3d border-white/10 group hover:border-primary/50 transition-all bg-white/[0.02]">
       {Icon && <Icon size={16} className="text-primary group-hover:animate-pulse" />}
       <div className="flex flex-col">
          <span className="text-[9px] font-black text-white/30 uppercase tracking-[0.4em] mb-0.5">{label}</span>
          <span className="text-sm font-bold font-mono text-white/90">{value}</span>
       </div>
    </div>
  );
}
