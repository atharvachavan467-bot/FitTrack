import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import dbConnect, { isMock } from "@/lib/db";
import { storage } from "@/lib/storage";
import Mission from "@/models/Mission";
import User from "@/models/User";

export async function GET(req: Request) {
  try {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    if (isMock) {
        const user = await storage.users.findOne({ email: session.user?.email });
        if (!user) return NextResponse.json({ message: "User not found" }, { status: 404 });
        const missions = await storage.missions.find({ userId: user._id });
        return NextResponse.json(missions);
    }

    await dbConnect();
    const user = await User.findOne({ email: session.user?.email });
    if (!user) return NextResponse.json({ message: "User not found" }, { status: 404 });

    const missions = await Mission.find({ userId: user._id }).sort({ createdAt: -1 });
    return NextResponse.json(missions);
  } catch (error: any) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}

import { profileKinematics } from "@/lib/kvp";

export async function POST(req: Request) {
  try {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { metrics, path, date, mode } = await req.json();

    // EXECUTE KINETIC VELOCITY PROFILING (KVP)
    const analysis = profileKinematics(path, mode || 'WALK');
    const integrity = {
        score: analysis.integrityScore,
        flags: analysis.flags,
        avgVelocity: analysis.avgVelocity,
        verified: analysis.integrityScore > 0.7
    };

    console.log(`KVP_SCAN: Mission from ${session.user?.email} - Score: ${integrity.score} - Flags: ${integrity.flags.length}`);

    if (isMock) {
        const user = await storage.users.findOne({ email: session.user?.email });
        if (!user) return NextResponse.json({ message: "User not found" }, { status: 404 });
        const newMission = await storage.missions.create({ userId: user._id, metrics, path, date, mode, integrity });
        return NextResponse.json(newMission, { status: 201 });
    }

    await dbConnect();
    const user = await User.findOne({ email: session.user?.email });
    if (!user) return NextResponse.json({ message: "User not found" }, { status: 404 });

    const newMission = await Mission.create({
      userId: user._id,
      metrics,
      path,
      date,
      mode,
      integrity
    });

    // Update user stats
    await User.findByIdAndUpdate(user._id, {
      $inc: {
        "stats.totalDistance": metrics.distance,
        "stats.totalPoints": metrics.points,
        "stats.totalMissions": 1
      }
    });

    return NextResponse.json(newMission, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}
