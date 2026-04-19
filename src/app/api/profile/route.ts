import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import dbConnect, { isMock } from "@/lib/db";
import { storage } from "@/lib/storage";
import User from "@/models/User";

export async function GET() {
  try {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    if (isMock) {
        const user = await storage.users.findOne({ email: session.user?.email });
        if (!user) return NextResponse.json({ message: "User not found" }, { status: 404 });
        return NextResponse.json(user);
    }

    await dbConnect();
    const user = await User.findOne({ email: session.user?.email });
    if (!user) return NextResponse.json({ message: "User not found" }, { status: 404 });

    return NextResponse.json(user);
  } catch (error: any) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { username, bio } = await req.json();

    if (isMock) {
        const updated = await storage.users.findOneAndUpdate({ email: session.user?.email }, { username, bio });
        return NextResponse.json(updated);
    }

    await dbConnect();
    const user = await User.findOneAndUpdate(
      { email: session.user?.email },
      { username, bio },
      { new: true }
    );

    if (!user) return NextResponse.json({ message: "User not found" }, { status: 404 });

    return NextResponse.json(user);
  } catch (error: any) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}
