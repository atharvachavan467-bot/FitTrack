"use client";

import { useState } from "react";
import { Info, LogOut, Settings, Trophy, User, Navigation2, History, LayoutDashboard, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

const navItems = [
  { href: "/dashboard", icon: LayoutDashboard, label: "DASHBOARD" },
  { href: "/missions",  icon: History,         label: "MISSIONS"   },
  { href: "/leaderboard", icon: Trophy,         label: "LEADERBOARD" },
  { href: "/profile",  icon: User,             label: "IDENTITY"   },
  { href: "/settings", icon: Settings,         label: "PROTOCOLS"  },
];

// ─── Desktop floating sidebar (md+) ──────────────────────────────────────────
function DesktopSidebar({ pathname }: { pathname: string }) {
  return (
    <aside className="fixed left-4 lg:left-6 top-1/2 -translate-y-1/2 z-[60] py-8 hidden md:block">
      <motion.div
        initial={{ x: -100, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        className="flex flex-col items-center gap-8 p-4 glass-3d rounded-[3rem] border-white/5 shadow-2xl animate-float"
      >
        <Link href="/">
          <motion.div
            whileHover={{ rotateY: 180, scale: 1.1 }}
            transition={{ type: "spring", stiffness: 300 }}
            className="h-11 w-11 flex items-center justify-center rounded-2xl bg-primary text-white font-black text-xl shadow-[0_0_20px_rgba(66,133,244,0.4)]"
          >
            F
          </motion.div>
        </Link>

        <div className="flex flex-col gap-6">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link key={item.href} href={item.href} className="relative group px-1">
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
                  <item.icon size={20} />
                  {isActive && (
                    <motion.div
                      layoutId="nav-active"
                      className="absolute inset-0 border border-primary/30 rounded-2xl z-[-1]"
                    />
                  )}
                </motion.div>

                {/* Tooltip */}
                <div className="absolute left-full ml-4 top-1/2 -translate-y-1/2 px-3 py-1 bg-black/90 text-primary text-[10px] font-black tracking-[0.2em] border border-primary/20 rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-all scale-90 group-hover:scale-100 shadow-2xl whitespace-nowrap">
                  {item.label}
                </div>
              </Link>
            );
          })}
        </div>

        <div className="flex flex-col gap-4 pt-6 border-t border-white/5 w-full items-center">
          <Link href="/login" className="text-red-500/40 hover:text-red-500 transition-colors hover:scale-110">
            <LogOut size={20} />
          </Link>
        </div>
      </motion.div>
    </aside>
  );
}

// ─── Mobile top bar + slide-over drawer ──────────────────────────────────────
function MobileNav({ pathname }: { pathname: string }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Top bar */}
      <header className="md:hidden fixed top-0 inset-x-0 z-[60] flex items-center justify-between px-4 py-3 bg-black/80 backdrop-blur-xl border-b border-white/5">
        <Link href="/" className="flex items-center gap-3">
          <div className="h-9 w-9 flex items-center justify-center rounded-xl bg-primary text-white font-black text-lg shadow-[0_0_15px_rgba(66,133,244,0.4)]">
            F
          </div>
          <span className="text-white font-black italic tracking-tighter text-lg">FitTrack</span>
        </Link>

        <button
          onClick={() => setOpen(true)}
          className="p-2 rounded-xl glass border-white/10 text-white/70 hover:text-white transition-colors"
          aria-label="Open menu"
        >
          <Menu size={22} />
        </button>
      </header>

      {/* Slide-over drawer */}
      <AnimatePresence>
        {open && (
          <>
            {/* Backdrop */}
            <motion.div
              key="backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              className="md:hidden fixed inset-0 z-[70] bg-black/60 backdrop-blur-sm"
            />

            {/* Drawer panel */}
            <motion.div
              key="drawer"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className="md:hidden fixed left-0 top-0 bottom-0 z-[80] w-72 bg-[#070707] border-r border-white/10 glass-3d flex flex-col"
            >
              {/* Drawer header */}
              <div className="flex items-center justify-between p-6 border-b border-white/5">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 flex items-center justify-center rounded-xl bg-primary text-white font-black text-xl">
                    F
                  </div>
                  <span className="text-white font-black italic tracking-tighter text-xl">FitTrack</span>
                </div>
                <button
                  onClick={() => setOpen(false)}
                  className="p-2 rounded-xl text-white/40 hover:text-white transition-colors"
                  aria-label="Close menu"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Nav links */}
              <nav className="flex-1 p-6 space-y-2 overflow-y-auto">
                {navItems.map((item, idx) => {
                  const isActive = pathname === item.href;
                  return (
                    <motion.div
                      key={item.href}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.05 }}
                    >
                      <Link
                        href={item.href}
                        onClick={() => setOpen(false)}
                        className={cn(
                          "flex items-center gap-4 px-4 py-3 rounded-2xl font-black text-sm tracking-wider uppercase transition-all",
                          isActive
                            ? "bg-primary/20 text-primary border border-primary/30 shadow-[0_0_20px_rgba(66,133,244,0.15)]"
                            : "text-white/40 hover:text-white hover:bg-white/5"
                        )}
                      >
                        <item.icon size={20} />
                        {item.label}
                      </Link>
                    </motion.div>
                  );
                })}
              </nav>

              {/* Drawer footer */}
              <div className="p-6 border-t border-white/5">
                <Link
                  href="/login"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-4 px-4 py-3 rounded-2xl text-red-500/60 hover:text-red-500 hover:bg-red-500/10 transition-all font-black text-sm tracking-wider uppercase"
                >
                  <LogOut size={20} />
                  LOGOUT
                </Link>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Mobile Bottom Tab Bar (always visible on mobile as secondary nav) */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-[60] bg-black/90 backdrop-blur-xl border-t border-white/5 flex">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex-1 flex flex-col items-center justify-center gap-1 py-3 transition-all",
                isActive ? "text-primary" : "text-white/30 hover:text-white"
              )}
            >
              <item.icon size={20} />
              <span className="text-[8px] font-black uppercase tracking-wider">
                {item.label.split(" ")[0]}
              </span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}

// ─── Main layout ──────────────────────────────────────────────────────────────
export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="flex h-screen w-full bg-[#050505] overflow-hidden selection:bg-primary/30">
      {/* Global HUD overlay */}
      <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
        <div className="absolute inset-0 cyber-grid opacity-[0.06]" />
        <div className="absolute inset-0 noise-overlay" />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black opacity-30" />
        <div className="scanline w-full h-full opacity-[0.03]" />
      </div>

      {/* Desktop sidebar */}
      <DesktopSidebar pathname={pathname} />

      {/* Mobile nav (top bar + bottom tabs + slide drawer) */}
      <MobileNav pathname={pathname} />

      {/* Main content */}
      <main
        className={cn(
          "flex-1 relative",
          // Dashboard (map) should never scroll — map fills the space
          "overflow-y-auto scrollbar-hide",
          // Desktop: offset for the floating sidebar
          "md:pl-28 lg:pl-32",
          // Mobile: top padding for header + bottom padding for tab bar
          "pt-16 pb-20 md:pt-0 md:pb-0",
          "px-0 md:pr-2 md:py-4"
        )}
        // Pass height as inline style so the h-full chain works
        style={{ height: "100%" }}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.97 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="w-full h-full"
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
