import NextAuth, { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import dbConnect, { isMock } from "@/lib/db";
import { storage } from "@/lib/storage";
import User from "@/models/User";

console.log("NEXTAUTH_CONFIG_INITIALIZED");

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        const email = credentials?.email?.toLowerCase().trim();
        console.log("AUTHORIZE_HANDSHAKE_START for:", email);
        
        if (!email || !credentials?.password) {
          console.error("AUTHORIZE_ERROR: Missing credentials");
          throw new Error("Invalid credentials");
        }

        if (isMock) {
            console.log("AUTONOMOUS_MODE_AUTH_DETECTED");
            const user = await storage.users.findOne({ email });
            console.log("USER_FETCH_RESULT:", user ? `FOUND (ID: ${user._id})` : "NOT_FOUND");
            
            if (!user) throw new Error("User not found");
            
            const isPasswordMatch = await bcrypt.compare(credentials.password, user.password);
            console.log("PASSWORD_VERIFICATION:", isPasswordMatch ? "SUCCESS" : "FAILED");
            
            if (!isPasswordMatch) throw new Error("Incorrect password");
            
            return { id: user._id, email: user.email, name: user.username };
        }

        await dbConnect();
        const user = await User.findOne({ email }).select("+password");

        if (!user) {
          console.error("USER_NOT_FOUND_IN_MONGO");
          throw new Error("User not found");
        }

        const isPasswordMatch = await bcrypt.compare(credentials.password, user.password);

        if (!isPasswordMatch) {
          console.error("PASSWORD_MISMATCH_IN_MONGO");
          throw new Error("Incorrect password");
        }

        return {
          id: user._id.toString(),
          email: user.email,
          name: user.username,
        };
      }
    })
  ],
  session: {
    strategy: "jwt",
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (token) {
        (session.user as any).id = token.id;
      }
      return session;
    }
  },
  pages: {
    signIn: "/login",
  },
  secret: process.env.NEXTAUTH_SECRET,
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
