import { NextResponse } from "next/server";
import dbConnect, { isMock } from "@/lib/db";
import { storage } from "@/lib/storage";
import User from "@/models/User";

export async function GET() {
  try {
    let topUsers: any[] = [];

    if (isMock) {
        topUsers = await storage.users.find();
        topUsers.sort((a,b) => b.stats.totalPoints - a.stats.totalPoints);
        topUsers = topUsers.slice(0, 20);
    } else {
        await dbConnect();
        topUsers = await User.find({})
          .sort({ "stats.totalPoints": -1 })
          .limit(20)
          .select("username stats bio level");
    }
    
    // Transform for the frontend leaderboard format
    const leaderboard = topUsers.map((user: any, index: number) => ({
      id: user._id.toString(),
      name: user.username,
      points: user.stats.totalPoints,
      distance: `${user.stats.totalDistance.toFixed(1)}km`,
      territories: user.stats.totalMissions, // Using total missions as territories for now
      rank: index + 1,
      level: user.level,
      bio: user.bio
    }));

    return NextResponse.json(leaderboard);
  } catch (error: any) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}
