"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { History, Target, Calendar, Activity, Zap, ChevronRight, Search, SlidersHorizontal, Trash2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function MissionsPage() {
  const [history, setHistory] = useState<any[]>([]);

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem('fittrack_history') || '[]');
    setHistory(saved);
  }, []);

  const deleteActivity = (id: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent triggering any row click events
    if (confirm("Are you sure you want to purge this mission record from the archive?")) {
        const updated = history.filter(item => item.id !== id);
        setHistory(updated);
        localStorage.setItem('fittrack_history', JSON.stringify(updated));
    }
  };

  return (
    <div className="p-8 space-y-8 bg-black min-h-screen text-white">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
           <h1 className="text-4xl font-black tracking-tight flex items-center gap-3">
             <History className="text-[#4285F4]" size={36} />
             MISSION LOGS
           </h1>
           <p className="text-white/40 font-mono text-sm tracking-widest mt-1 uppercase">Archive of territorial expansions</p>
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
            <div className="relative flex-1 md:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-white/20" size={16} />
                <Input 
                    placeholder="Search mission ID..." 
                    className="pl-10 border-white/10 bg-white/5 focus-visible:ring-[#4285F4]"
                />
            </div>
            <Button variant="outline" className="border-white/10 bg-white/5">
                <SlidersHorizontal size={18} />
            </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard label="Total Missions" value={history.length.toString()} icon={Target} sub="Successful syncs" />
        <StatCard label="Total Effort" value={`${history.reduce((a, c) => a + parseFloat(c.distance), 0).toFixed(1)}km`} icon={Activity} sub="Distance covered" />
        <StatCard label="Total Rewards" value={history.reduce((a, c) => a + c.points, 0).toLocaleString()} icon={Zap} sub="Points accumulated" />
      </div>

      <Card className="bg-white/5 border-white/10 backdrop-blur-md overflow-hidden">
        <CardHeader className="border-b border-white/5 bg-white/[0.02]">
           <CardTitle className="text-xl">Activity Timeline</CardTitle>
           <CardDescription>Comprehensive breakdown of your explorer lifecycle.</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-white/5">
            {history.length === 0 ? (
                <div className="text-center py-20 text-white/20">
                    <History className="mx-auto mb-4 opacity-20" size={64} />
                    <p className="font-mono tracking-widest uppercase">No data found in local archive</p>
                    <p className="text-xs mt-2">Go to the map to start your first mission.</p>
                </div>
            ) : (
                history.map((session, index) => (
                    <div key={session.id} className="group flex flex-col md:flex-row items-start md:items-center gap-6 p-6 hover:bg-white/[0.03] transition-all cursor-pointer">
                        <div className="flex items-center gap-4 flex-1">
                             <div className="w-12 h-12 rounded-2xl bg-[#4285F4]/10 flex items-center justify-center text-[#4285F4] group-hover:bg-[#4285F4]/20 transition-colors">
                                <Zap size={24} />
                             </div>
                             <div>
                                <h3 className="font-bold text-lg leading-tight">Sync #{history.length - index}</h3>
                                <div className="flex items-center gap-3 mt-1 text-xs text-white/40 font-mono">
                                    <span className="flex items-center gap-1"><Calendar size={12} /> {session.date}</span>
                                    <span className="w-1 h-1 rounded-full bg-white/20" />
                                    <span>ID: {session.id.slice(-6)}</span>
                                </div>
                             </div>
                        </div>

                        <div className="grid grid-cols-3 gap-8 md:gap-12 w-full md:w-auto">
                            <SmallStat label="Distance" value={`${session.distance}km`} />
                            <SmallStat label="Steps" value={session.steps.toLocaleString()} />
                            <SmallStat label="Duration" value={session.time} />
                        </div>

                        <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-end border-t md:border-t-0 border-white/5 pt-4 md:pt-0">
                            <div className="text-right">
                                <p className="text-xs uppercase tracking-widest text-[#4285F4] font-bold">Reward</p>
                                <p className="text-lg font-black font-mono">+{session.points}</p>
                            </div>
                            <div className="flex items-center gap-2">
                                <button 
                                    onClick={(e) => deleteActivity(session.id, e)}
                                    className="p-2 text-white/10 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-all"
                                    title="Delete Mission"
                                >
                                    <Trash2 size={18} />
                                </button>
                                <ChevronRight className="text-white/20 group-hover:text-white transition-colors" />
                            </div>
                        </div>
                    </div>
                ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function StatCard({ label, value, icon: Icon, sub }: any) {
    return (
        <Card className="bg-white/5 border-white/10 overflow-hidden relative group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-[#4285F4]/10 rounded-full -mr-12 -mt-12 blur-2xl group-hover:bg-[#4285F4]/20 transition-colors" />
            <CardContent className="p-6">
                <Icon className="text-[#4285F4] mb-4" size={24} />
                <p className="text-[10px] uppercase tracking-[0.3em] text-white/30 mb-1">{label}</p>
                <div className="flex items-baseline gap-2">
                    <p className="text-3xl font-black tracking-tight">{value}</p>
                    <p className="text-xs text-white/40 font-mono">{sub}</p>
                </div>
            </CardContent>
        </Card>
    )
}

function SmallStat({ label, value }: any) {
    return (
        <div className="flex flex-col">
            <span className="text-[10px] uppercase tracking-widest text-white/30 mb-0.5">{label}</span>
            <span className="font-bold font-mono">{value}</span>
        </div>
    )
}
