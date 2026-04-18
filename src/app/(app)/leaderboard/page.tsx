"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Trophy, Medal, Crown, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";

const leaderboardData = [
  { id: 1, name: "Alex Rivers", points: 12450, distance: "85.4km", territories: 12, rank: 1 },
  { id: 2, name: "Sarah Chen", points: 11200, distance: "72.1km", territories: 9, rank: 2 },
  { id: 3, name: "Marcus Thorne", points: 9800, distance: "65.8km", territories: 7, rank: 3 },
  { id: 4, name: "Elena Volkov", points: 8500, distance: "58.2km", territories: 6, rank: 4 },
  { id: 5, name: "Jordan Smith", points: 7200, distance: "45.9km", territories: 5, rank: 5 },
  { id: 6, name: "Keiko Tanaka", points: 6800, distance: "42.1km", territories: 4, rank: 6 },
];

export default function LeaderboardPage() {
  return (
    <div className="p-8 space-y-8 bg-black min-h-screen text-white">
      <div className="flex flex-col gap-2">
        <h1 className="text-4xl font-bold tracking-tight">Global Leaderboard</h1>
        <p className="text-white/60">Top performers in territory captures and movement distance.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {leaderboardData.slice(0, 3).map((user, idx) => (
          <Card key={user.id} className="bg-white/5 border-white/10 backdrop-blur-md relative overflow-hidden group hover:border-[#4285F4]/50 transition-colors">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
               {idx === 0 && <Crown size={80} className="text-yellow-500" />}
               {idx === 1 && <Medal size={80} className="text-gray-300" />}
               {idx === 2 && <Medal size={80} className="text-orange-600" />}
            </div>
            <CardHeader>
               <CardTitle className="flex items-center gap-3">
                  <span className="text-4xl font-black opacity-20">#{user.rank}</span>
                  {user.name}
               </CardTitle>
               <CardDescription className="text-white/60">Elite Explorer</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                 <div>
                    <p className="text-xs uppercase text-white/40 tracking-widest mb-1">Points</p>
                    <p className="text-2xl font-bold text-[#4285F4]">{user.points.toLocaleString()}</p>
                 </div>
                 <div>
                    <p className="text-xs uppercase text-white/40 tracking-widest mb-1">Zones</p>
                    <p className="text-2xl font-bold text-pink-500">{user.territories}</p>
                 </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="bg-white/5 border-white/10 backdrop-blur-md">
        <CardHeader>
           <div className="flex justify-between items-center">
              <CardTitle>Rankings</CardTitle>
              <div className="flex gap-4 text-xs font-mono">
                 <button className="text-[#4285F4] underline underline-offset-4">Weekly</button>
                 <button className="text-white/40 hover:text-white">Monthly</button>
                 <button className="text-white/40 hover:text-white">All Time</button>
              </div>
           </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/10 text-left text-xs uppercase tracking-widest text-white/40">
                  <th className="px-6 py-4 font-medium">Rank</th>
                  <th className="px-6 py-4 font-medium">Player</th>
                  <th className="px-6 py-4 font-medium text-right">Distance</th>
                  <th className="px-6 py-4 font-medium text-right">Territories</th>
                  <th className="px-6 py-4 font-medium text-right">Points</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {leaderboardData.map((user) => (
                  <tr key={user.id} className="group hover:bg-white/[0.02] transition-colors">
                    <td className="px-6 py-4">
                      <div className={cn(
                        "w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm",
                        user.rank === 1 ? "bg-yellow-500/20 text-yellow-500" :
                        user.rank === 2 ? "bg-gray-300/20 text-gray-300" :
                        user.rank === 3 ? "bg-orange-600/20 text-orange-600" :
                        "bg-white/5 text-white/60"
                      )}>
                        {user.rank}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-white/10" />
                        <span className="font-medium">{user.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right font-mono text-white/70">{user.distance}</td>
                    <td className="px-6 py-4 text-right font-mono text-pink-500">{user.territories}</td>
                    <td className="px-6 py-4 text-right font-mono text-[#4285F4] font-bold">{user.points.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
