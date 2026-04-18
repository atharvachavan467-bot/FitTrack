"use client";

import { Info, LogOut, Settings, Trophy, User, Navigation2, History } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const navItems = [
    { href: "/dashboard", icon: Navigation2, label: "Map" },
    { href: "/missions", icon: History, label: "Missions" },
    { href: "/leaderboard", icon: Trophy, label: "Leaderboard" },
    { href: "/profile", icon: User, label: "Profile" },
    { href: "/settings", icon: Settings, label: "Settings" },
  ];

  return (
    <div className="flex h-screen w-full bg-black overflow-hidden">
      {/* Sidebar Navigation */}
      <aside className="w-16 md:w-20 border-r border-white/10 bg-black flex flex-col items-center py-8 gap-10 z-20">
        <Link href="/">
          <div className="h-10 w-10 flex items-center justify-center rounded-xl bg-white text-black font-bold text-xl">
            F
          </div>
        </Link>

        <div className="flex flex-col gap-8">
          {navItems.map((item) => (
            <Link 
              key={item.href}
              href={item.href} 
              title={item.label}
              className={cn(
                "transition-colors",
                pathname === item.href ? "text-[#4285F4]" : "text-white/40 hover:text-white"
              )}
            >
              <item.icon size={24} />
            </Link>
          ))}
        </div>

        <div className="mt-auto flex flex-col gap-6">
          <Link href="#" className="text-white/40 hover:text-white transition-colors">
            <Info size={24} />
          </Link>
          <Link href="/login" className="text-red-500/60 hover:text-red-500 transition-colors">
            <LogOut size={24} />
          </Link>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 relative overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
