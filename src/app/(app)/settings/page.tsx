"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Map, Bell, Shield, User, Smartphone, Zap, Hexagon, Cpu, Database, Satellite, Atom, Radio, Save, X, Activity } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect, useMemo } from "react";
import { cn } from "@/lib/utils";
import { AntiGravityCanvas } from "@/components/ui/particle-effect-for-hero";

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

export default function SettingsPage() {
  const [displayName, setDisplayName] = useState("Viper Explorer");
  const [bio, setBio] = useState("");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const savedUser = localStorage.getItem('fittrack_username');
    const savedBio = localStorage.getItem('fittrack_bio');
    if (savedUser) setDisplayName(savedUser);
    if (savedBio) setBio(savedBio);
  }, []);

  const handleSave = () => {
    localStorage.setItem('fittrack_username', displayName);
    localStorage.setItem('fittrack_bio', bio);
  };

  const backgroundElements = useMemo(() => {
    if (!mounted) return [];
    const icons = [Hexagon, Cpu, Database, Atom, Satellite, Shield, Zap, Radio];
    return Array.from({ length: 15 }).map((_, i) => ({
        icon: icons[i % icons.length],
        x: `${Math.random() * 100}%`,
        y: `${Math.random() * 100}%`,
        size: 30 + Math.random() * 60,
        delay: Math.random() * 10,
        duration: 10 + Math.random() * 20,
        opacity: 0.03 + Math.random() * 0.05
    }));
  }, [mounted]);

  return (
    <div className="p-4 md:p-8 lg:p-12 space-y-12 min-h-screen text-white relative overflow-hidden bg-[#020202]">
      {/* Background Layer */}
      <div className="absolute inset-0 z-0">
         <AntiGravityCanvas />
         <div className="absolute inset-0 bg-black/80 backdrop-blur-[2px]" />
         <div className="absolute inset-0 cyber-grid opacity-10" />
         
         {mounted && backgroundElements.map((el, i) => (
             <FloatingObject key={i} {...el} />
         ))}
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 space-y-12"
      >
          <div className="flex flex-col gap-4">
            <h1 className="text-5xl md:text-7xl font-black tracking-tighter italic holographic-text uppercase">CORE_PREFERENCES</h1>
            <p className="text-white/40 font-mono text-xs tracking-[0.4em] uppercase font-black">Adjust system parameters and bio-sync priority.</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-12">
            {/* Navigation Sidebar */}
            <motion.div 
              initial={{ x: -50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              className="flex flex-col gap-3"
            >
                {[
                    { label: "Account", icon: User, active: true },
                    { label: "Map Interface", icon: Map },
                    { label: "Notifications", icon: Bell },
                    { label: "Privacy & Security", icon: Shield },
                    { label: "Device Sync", icon: Smartphone },
                ].map((item, idx) => (
                    <motion.button 
                        key={item.label}
                        whileHover={{ x: 10 }}
                        className={cn(
                          "flex items-center gap-4 px-6 py-4 rounded-2xl transition-all border border-transparent",
                          item.active 
                            ? 'bg-primary/20 text-primary border-primary/20 shadow-[0_0_20px_rgba(66,133,244,0.15)] font-black italic tracking-tighter' 
                            : 'text-white/30 hover:bg-white/5 hover:text-white font-black italic tracking-tighter'
                        )}
                    >
                        <item.icon size={20} className={item.active ? "animate-pulse" : ""} />
                        <span className="uppercase text-sm">{item.label}</span>
                    </motion.button>
                ))}
            </motion.div>

            {/* Settings Content */}
            <div className="lg:col-span-3 space-y-10">
                <motion.section 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                >
                    <Card className="glass-3d bg-white/[0.02] border-white/5 overflow-hidden backdrop-blur-3xl">
                        <CardHeader className="p-10 border-b border-white/5 bg-white/[0.01]">
                            <CardTitle className="text-3xl font-black italic tracking-tighter holographic-text">IDENTITY_HANDSHAKE</CardTitle>
                            <CardDescription className="text-white/30 uppercase text-[9px] tracking-[0.4em] font-black">Configure how the mesh identifies your node.</CardDescription>
                        </CardHeader>
                        <CardContent className="p-10 space-y-8">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-3">
                                    <Label className="text-[10px] uppercase tracking-[0.4em] text-white/40 font-black" htmlFor="display-name">Node ID</Label>
                                    <Input 
                                        id="display-name" 
                                        value={displayName} 
                                        onChange={(e) => setDisplayName(e.target.value)}
                                        className="h-14 bg-white/5 border-white/10 focus:border-primary/50 text-white font-mono rounded-xl px-6" 
                                    />
                                </div>
                                <div className="space-y-3">
                                    <Label className="text-[10px] uppercase tracking-[0.4em] text-white/40 font-black" htmlFor="title">Assigned Rank</Label>
                                    <Input id="title" defaultValue="Elite Tracker" className="h-14 bg-white/5 border-white/10 focus:border-primary/50 text-white font-mono rounded-xl px-6" />
                                </div>
                            </div>
                            <div className="space-y-3">
                                <Label className="text-[10px] uppercase tracking-[0.4em] text-white/40 font-black" htmlFor="bio">Bio Stream</Label>
                                <textarea 
                                    id="bio" 
                                    value={bio}
                                    onChange={(e) => setBio(e.target.value)}
                                    rows={3}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl px-6 py-4 focus:outline-none focus:border-primary/50 text-white font-mono text-sm resize-none" 
                                />
                            </div>
                        </CardContent>
                    </Card>
                </motion.section>

                <motion.section 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                >
                    <Card className="glass-3d bg-white/[0.02] border-white/5 overflow-hidden backdrop-blur-3xl">
                        <CardHeader className="p-10 border-b border-white/5 bg-white/[0.01]">
                            <CardTitle className="text-3xl font-black italic tracking-tighter holographic-text">OPERATIONAL_SYNC</CardTitle>
                            <CardDescription className="text-white/30 uppercase text-[9px] tracking-[0.4em] font-black">Manage real-time telemetry and visibility.</CardDescription>
                        </CardHeader>
                        <CardContent className="p-10 space-y-8">
                            {[
                                { label: "High Accuracy GPS", desc: "Sync prioritized geospatial nodes for precise claims.", checked: true },
                                { label: "Public Mesh Visibility", desc: "Allow other nodes to see your real-time path traces.", checked: true },
                                { label: "Ghost Protocol", desc: "Mask identify details while exploring sectors.", checked: false },
                            ].map((toggle, i) => (
                                <div key={i} className="flex items-center justify-between group">
                                    <div className="space-y-1">
                                        <Label className="text-lg font-black italic tracking-tighter group-hover:text-primary transition-colors">{toggle.label}</Label>
                                        <p className="text-[11px] text-white/30 font-medium tracking-tight uppercase tracking-[0.1em]">{toggle.desc}</p>
                                    </div>
                                    <Switch defaultChecked={toggle.checked} className="data-[state=checked]:bg-primary" />
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                </motion.section>

                <motion.section 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                >
                    <Card className="glass-3d bg-white/[0.02] border-red-500/10 overflow-hidden backdrop-blur-3xl">
                        <CardHeader className="p-10 border-b border-red-500/10 bg-red-500/[0.02]">
                            <CardTitle className="text-3xl font-black italic tracking-tighter text-red-500 uppercase">DANGER_ZONE</CardTitle>
                            <CardDescription className="text-red-500/40 uppercase text-[9px] tracking-[0.4em] font-black">High-risk terminal actions. Proceed with caution.</CardDescription>
                        </CardHeader>
                        <CardContent className="p-10 space-y-8">
                            <div className="flex items-center justify-between group">
                                <div className="space-y-1">
                                    <Label className="text-lg font-black italic tracking-tighter text-white group-hover:text-red-500 transition-colors uppercase">PURGE_MISSION_DATA</Label>
                                    <p className="text-[11px] text-white/30 font-medium tracking-tight uppercase">Irreversibly delete all historical territorial expansion records.</p>
                                </div>
                                <Button 
                                    onClick={() => {
                                        if (confirm("WARNING: You are about to irreversible purge all mission telemetry. This action cannot be undone. Proceed?")) {
                                            localStorage.removeItem('fittrack_history');
                                            alert("Mission archive purged successfully.");
                                            window.location.reload();
                                        }
                                    }}
                                    className="h-12 px-8 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white border border-red-500/20 rounded-xl font-black italic tracking-tight transition-all"
                                >
                                    PURGE_DATA
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </motion.section>

                <div className="flex justify-end gap-6 pb-12">
                    <Button variant="outline" className="h-14 px-10 border-white/10 bg-white/5 text-white/40 hover:text-white font-black italic tracking-tight rounded-2xl">
                       <X className="mr-2 h-4 w-4" /> REVERT
                    </Button>
                    <Button 
                        onClick={handleSave} 
                        className="h-14 px-10 bg-primary hover:bg-blue-600 text-white font-black italic tracking-tight rounded-2xl shadow-xl shadow-primary/20 active:scale-95 transition-all"
                    >
                       <Save className="mr-2 h-4 w-4" /> COMMIT_CHANGES
                    </Button>
                </div>
            </div>
          </div>
      </motion.div>
    </div>
  );
}
