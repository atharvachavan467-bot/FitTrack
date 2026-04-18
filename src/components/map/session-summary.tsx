"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Trophy, MapPin, Activity, Clock, Zap, ArrowRight, Share2 } from "lucide-react";
import { motion } from "framer-motion";

interface SummaryProps {
    distance: string;
    steps: number;
    time: string;
    points: number;
    onClose: () => void;
}

export function SessionSummary({ distance, steps, time, points, onClose }: SummaryProps) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="w-full max-w-lg"
      >
        <Card className="border-white/20 bg-black/90 text-white shadow-[0_0_50px_rgba(66,133,244,0.3)] overflow-hidden">
          <div className="h-2 bg-gradient-to-r from-[#4285F4] via-pink-500 to-[#4285F4] animate-gradient-x" />
          
          <CardHeader className="text-center pb-2">
            <div className="mx-auto w-16 h-16 rounded-full bg-[#4285F4]/20 flex items-center justify-center mb-4 border border-[#4285F4]/30">
                <Trophy className="text-[#4285F4]" size={32} />
            </div>
            <CardTitle className="text-3xl font-black tracking-tight">Mission Briefing</CardTitle>
            <CardDescription className="text-white/60">Session successfully synced to the global grid.</CardDescription>
          </CardHeader>

          <CardContent className="space-y-6 py-6">
            <div className="grid grid-cols-2 gap-4">
                <SummaryStat icon={Activity} label="Distance" value={`${distance}km`} color="text-white" />
                <SummaryStat icon={Zap} label="Points" value={`+${points}`} color="text-[#4285F4]" />
                <SummaryStat icon={Clock} label="Time" value={time} color="text-white/80" />
                <SummaryStat icon={MapPin} label="Steps" value={steps.toLocaleString()} color="text-pink-500" />
            </div>

            <div className="p-4 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between">
                <div>
                    <p className="text-[10px] uppercase tracking-widest text-white/40">Territory Status</p>
                    <p className="font-bold">Sector 7G Captured</p>
                </div>
                <div className="px-3 py-1 bg-green-500/20 text-green-500 rounded-full text-[10px] font-bold">STABLE</div>
            </div>

            <div className="flex gap-4 pt-4">
                <Button variant="outline" className="flex-1 border-white/10 hover:bg-white/5 gap-2" onClick={onClose}>
                    <Share2 size={16} /> Share
                </Button>
                <Button className="flex-1 bg-[#4285F4] hover:bg-[#3367D6] font-bold gap-2" onClick={onClose}>
                    Close Feed <ArrowRight size={16} />
                </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}

function SummaryStat({ icon: Icon, label, value, color }: { icon: any, label: string, value: string, color: string }) {
    return (
        <div className="p-4 rounded-2xl bg-white/5 border border-white/5 flex flex-col items-center gap-1 text-center">
            <Icon size={18} className="text-white/40 mb-1" />
            <p className="text-[10px] uppercase tracking-widest text-white/30">{label}</p>
            <p className={`text-xl font-bold font-mono ${color}`}>{value}</p>
        </div>
    )
}
