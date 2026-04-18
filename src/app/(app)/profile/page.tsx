"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { User, Trophy, Activity, Award, Shield, Zap, Target } from "lucide-react";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Save, Edit3 } from "lucide-react";

export default function ProfilePage() {
  const [history, setHistory] = useState<any[]>([]);
  const [username, setUsername] = useState("Viper Explorer");
  const [bio, setBio] = useState("Walking the edges of the digital world.");
  const [isEditing, setIsEditing] = useState(false);

  // Form states for the modal
  const [editName, setEditName] = useState("");
  const [editBio, setEditBio] = useState("");

  useEffect(() => {
    const savedHistory = JSON.parse(localStorage.getItem('fittrack_history') || '[]');
    const savedUser = localStorage.getItem('fittrack_username');
    const savedBio = localStorage.getItem('fittrack_bio');
    
    setHistory(savedHistory);
    if (savedUser) setUsername(savedUser);
    if (savedBio) setBio(savedBio);
  }, []);

  const handleSave = () => {
    localStorage.setItem('fittrack_username', editName);
    localStorage.setItem('fittrack_bio', editBio);
    setUsername(editName);
    setBio(editBio);
    setIsEditing(false);
  };

  const stats = [
    { label: "Total Distance", value: `${history.reduce((acc, curr) => acc + parseFloat(curr.distance), 0).toFixed(1)} km`, icon: Activity, color: "text-[#4285F4]" },
    { label: "Sessions", value: history.length.toString(), icon: Target, color: "text-pink-500" },
    { label: "Global Rank", value: "#1,242", icon: Trophy, color: "text-yellow-500" },
    { label: "Total Points", value: history.reduce((acc, curr) => acc + curr.points, 0).toLocaleString(), icon: Zap, color: "text-orange-400" },
  ];

  const badges = [
    { name: "First Mile", icon: Shield, description: "Completed your first 1km track." },
    { name: "Urban Conqueror", icon: Award, description: "Claimed 10 territories in a city area." },
    { name: "Weekend Warrior", icon: Activity, description: "Logged tracks 4 weekends in a row." },
    { name: "Pathfinder", icon: Target, description: "Discovered a new zone first." },
  ];

  return (
    <div className="p-8 space-y-8 bg-black min-h-screen text-white relative">
      <AnimatePresence>
        {isEditing && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 bg-black/80 backdrop-blur-md"
                    onClick={() => setIsEditing(false)}
                />
                <motion.div 
                    initial={{ scale: 0.9, opacity: 0, y: 20 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ scale: 0.9, opacity: 0, y: 20 }}
                    className="relative w-full max-w-md bg-[#121212] border border-white/10 rounded-3xl p-8 shadow-2xl"
                >
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-2xl font-bold">Edit Profile</h2>
                        <button onClick={() => setIsEditing(false)} className="p-2 hover:bg-white/5 rounded-full transition-colors">
                            <X size={20} className="text-white/40" />
                        </button>
                    </div>

                    <div className="space-y-6">
                        <div className="space-y-2">
                            <label className="text-xs uppercase tracking-widest text-white/40 font-semibold">User Handler</label>
                            <input 
                                type="text"
                                value={editName}
                                onChange={(e) => setEditName(e.target.value)}
                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-[#4285F4] transition-colors"
                                placeholder="Enter username..."
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs uppercase tracking-widest text-white/40 font-semibold">Mission Statement (Bio)</label>
                            <textarea 
                                value={editBio}
                                onChange={(e) => setEditBio(e.target.value)}
                                rows={3}
                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-[#4285F4] transition-colors resize-none"
                                placeholder="What is your mission?"
                            />
                        </div>

                        <button 
                            onClick={handleSave}
                            className="w-full py-4 bg-[#4285F4] hover:bg-[#3367D6] rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg shadow-[#4285F4]/20"
                        >
                            <Save size={18} />
                            Save Identity
                        </button>
                    </div>
                </motion.div>
            </div>
        )}
      </AnimatePresence>

      {/* Header Profile Info */}
      <div className="flex flex-col md:flex-row items-center gap-8 border-b border-white/10 pb-8">
        <div className="relative">
          <div className="w-32 h-32 rounded-3xl bg-gradient-to-br from-[#4285F4] to-pink-500 p-1 shadow-[0_0_30px_rgba(66,133,244,0.3)]">
             <div className="w-full h-full bg-black rounded-[22px] flex items-center justify-center">
                <User size={64} className="text-white/80" />
             </div>
          </div>
          <div className="absolute -bottom-2 -right-2 bg-[#4285F4] rounded-full p-2 border-4 border-black">
             <Zap size={20} className="text-white" />
          </div>
        </div>

        <div className="text-center md:text-left flex-1">
          <h1 className="text-4xl font-bold tracking-tight">{username}</h1>
          <p className="text-white/60 mb-4 italic opacity-80">"{bio}"</p>
          <div className="flex flex-wrap justify-center md:justify-start gap-4">
            <span className="px-3 py-1 rounded-full border border-white/10 bg-white/5 text-xs font-mono">Lvl 24 Adventurer</span>
            <span className="px-3 py-1 rounded-full border border-white/10 bg-[#4285F4]/10 text-xs font-mono text-[#4285F4]">Verified Stalker</span>
          </div>
        </div>

        <div className="flex gap-4">
          <button 
            onClick={() => {
                setEditName(username);
                setEditBio(bio);
                setIsEditing(true);
            }}
            className="px-6 py-2 rounded-xl bg-white text-black font-bold hover:bg-white/90 transition-all flex items-center gap-2 shadow-xl hover:scale-105"
          >
            <Edit3 size={18} />
            Edit Profile
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <Card key={stat.label} className="bg-white/5 border-white/10 backdrop-blur-md hover:border-white/20 transition-colors">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className={stat.color}>
                   <stat.icon size={28} />
                </div>
                <div>
                   <p className="text-xs uppercase text-white/40 tracking-widest">{stat.label}</p>
                   <p className="text-2xl font-bold font-mono">{stat.value}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Mission History */}
        <Card className="bg-white/5 border-white/10 backdrop-blur-md">
          <CardHeader>
            <CardTitle className="text-xl">Mission History</CardTitle>
            <CardDescription className="text-white/40">Your latest automated land claims.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
            {history.length === 0 ? (
                <div className="text-center py-12 text-white/10">
                    <Activity className="mx-auto mb-2 opacity-30" size={48} />
                    <p>No missions logged yet.</p>
                </div>
            ) : (
                history.map((session) => (
                  <div key={session.id} className="flex items-center gap-4 p-4 rounded-2xl border border-white/5 bg-white/[0.02] hover:bg-white/5 transition-all group hover:border-[#4285F4]/30">
                    <div className="w-12 h-12 rounded-xl bg-[#4285F4]/10 flex items-center justify-center text-[#4285F4] group-hover:bg-[#4285F4]/20 transition-colors">
                       <Target size={24} />
                    </div>
                    <div className="flex-1">
                       <p className="font-bold text-white/90">Sector Sync Success</p>
                       <p className="text-xs text-white/40 font-mono italic">{session.distance}km • {session.steps} steps • {session.time}</p>
                    </div>
                    <div className="text-right">
                        <p className="text-sm font-bold font-mono text-[#4285F4]">+{session.points}</p>
                        <p className="text-[10px] text-white/20 font-mono uppercase tracking-tighter">{session.date}</p>
                    </div>
                  </div>
                ))
            )}
          </CardContent>
        </Card>

        {/* Badges / achievements */}
        <Card className="bg-white/5 border-white/10 backdrop-blur-md">
          <CardHeader>
            <CardTitle className="text-xl">Earned Badges</CardTitle>
            <CardDescription className="text-white/40">Locked and unlocked achievements.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              {badges.map((badge) => (
                <div key={badge.name} className="p-4 rounded-2xl border border-white/5 bg-white/[0.02] flex flex-col items-center text-center gap-2 group hover:border-[#4285F4]/30 transition-all hover:bg-white/5">
                   <div className="w-14 h-14 rounded-full bg-[#4285F4]/10 flex items-center justify-center text-[#4285F4] group-hover:scale-110 transition-transform shadow-[0_0_20px_rgba(66,133,244,0.1)]">
                      <badge.icon size={28} />
                   </div>
                   <p className="font-bold text-sm tracking-tight">{badge.name}</p>
                   <p className="text-[10px] text-white/30 leading-tight px-2">{badge.description}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
