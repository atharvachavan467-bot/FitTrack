import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import dbConnect, { isMock } from "@/lib/db";
import { storage } from "@/lib/storage";
import User from "@/models/User";

export async function POST(req: Request) {
  try {
    const { username, email: rawEmail, password } = await req.json();
    const email = rawEmail?.toLowerCase().trim();

    if (!username || !email || !password) {
      return NextResponse.json({ message: "Missing fields" }, { status: 400 });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    if (isMock) {
        const existingUser = await storage.users.findOne({ email });
        if (existingUser) return NextResponse.json({ message: "User already exists" }, { status: 400 });
        
        await storage.users.create({ username, email, password: hashedPassword });
        return NextResponse.json({ message: "User registered successfully (AUTONOMOUS_MODE)" }, { status: 201 });
    }

    await dbConnect();
    // Check if user exists
    const existingUser = await User.findOne({ $or: [{ email }, { username }] });
    if (existingUser) {
      return NextResponse.json({ message: "User already exists" }, { status: 400 });
    }

    await User.create({
      username,
      email,
      password: hashedPassword,
    });

    return NextResponse.json({ message: "User registered successfully" }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}
