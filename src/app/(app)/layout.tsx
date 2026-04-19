"use client";

import { Info, LogOut, Settings, Trophy, User, Navigation2, History, LayoutDashboard } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const navItems = [
    { href: "/dashboard", icon: LayoutDashboard, label: "DASHBOARD" },
    { href: "/missions", icon: History, label: "MISSIONS" },
    { href: "/leaderboard", icon: Trophy, label: "LEADERBOARD" },
    { href: "/profile", icon: User, label: "IDENTITY" },
    { href: "/settings", icon: Settings, label: "PROTOCOLS" },
  ];

  return (
    <div className="flex h-screen w-full bg-[#050505] overflow-hidden selection:bg-primary/30">
      {/* Global HUD Layer */}
      <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
         <div className="absolute inset-0 cyber-grid opacity-10" />
         <div className="absolute inset-0 noise-overlay" />
         <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black opacity-40" />
         <div className="scanline w-full h-full opacity-[0.03]" />
      </div>

      {/* Futuristic Floating Sidebar */}
      <aside className="fixed left-6 top-1/2 -translate-y-1/2 z-[60] py-8 hidden md:block">
        <motion.div 
          initial={{ x: -100, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className="flex flex-col items-center gap-10 p-4 glass-3d rounded-[3rem] border-white/5 shadow-2xl animate-float"
        >
          <Link href="/">
            <motion.div 
              whileHover={{ rotateY: 180, scale: 1.1 }}
              transition={{ type: "spring", stiffness: 300 }}
              className="h-12 w-12 flex items-center justify-center rounded-2xl bg-primary text-white font-black text-2xl shadow-[0_0_20px_rgba(66,133,244,0.4)]"
            >
              F
            </motion.div>
          </Link>

          <div className="flex flex-col gap-8">
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link 
                  key={item.href}
                  href={item.href} 
                  className="relative group px-1"
                >
                  <motion.div
                    whileHover={{ scale: 1.2, x: 5 }}
                    whileTap={{ scale: 0.9 }}
                    className={cn(
                      "p-3 rounded-2xl transition-all duration-300 relative z-10",
                      isActive 
                        ? "bg-primary/20 text-primary shadow-[0_0_15px_rgba(66,133,244,0.3)]" 
                        : "text-white/30 hover:text-white hover:bg-white/5"
                    )}
                  >
                    <item.icon size={22} />
                    {isActive && (
                      <motion.div 
                        layoutId="nav-active"
                        className="absolute inset-0 border border-primary/30 rounded-2xl z-[-1]"
                      />
                    )}
                  </motion.div>
                  
                  <div className="absolute left-full ml-6 top-1/2 -translate-y-1/2 px-3 py-1 bg-black/90 text-primary text-[10px] font-black tracking-[0.2em] border border-primary/20 rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-all scale-90 group-hover:scale-100 shadow-2xl whitespace-nowrap">
                    {item.label}
                  </div>
                </Link>
              );
            })}
          </div>

          <div className="mt-8 flex flex-col gap-6 pt-8 border-t border-white/5 w-full items-center">
            <Link href="/login" className="text-red-500/40 hover:text-red-500 transition-colors hover:scale-110">
              <LogOut size={22} />
            </Link>
          </div>
        </motion.div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 relative overflow-y-auto md:pl-32 pr-2 py-4 scrollbar-hide">
        <AnimatePresence mode="wait">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 20, rotateX: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, rotateX: -10, scale: 0.95 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="w-full h-full"
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
