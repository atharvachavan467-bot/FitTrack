"use client";

import React, { useRef, useState, useEffect, useMemo } from "react";
import { AntiGravityCanvas } from "@/components/ui/particle-effect-for-hero";
import { 
  Shield, Zap, Globe, Box, ArrowRight, Activity, Cpu, Hexagon, Layers, 
  Power, Atom, Database, Radio, Satellite, Target, Binary, Fingerprint, 
  Dna, Crosshair, MapPin
} from "lucide-react";
import { motion, useScroll, useTransform, useSpring, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { cn } from "@/lib/utils";

// --- ADVANCED 3D BACKGROUND SYSTEM ---

function FloatingObject({ icon: Icon, delay = 0, x = "0%", y = "0%", size = 40, duration = 8, opacity = 0.1 }: { icon: any, delay?: number, x?: string, y?: string, size?: number, duration?: number, opacity?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0 }}
      animate={{ 
        opacity: [opacity, opacity * 3, opacity],
        scale: [1, 1.1, 1],
        rotate: [0, 360],
        x: ["-20px", "20px", "-20px"],
        y: ["-20px", "20px", "-20px"]
      }}
      transition={{ 
        duration, 
        delay, 
        repeat: Infinity, 
        ease: "easeInOut",
      }}
      className="absolute pointer-events-none z-0 text-primary blur-[2px] lg:blur-[6px]"
      style={{ left: x, top: y }}
    >
      <Icon size={size} />
    </motion.div>
  );
}

function OrbitalRing({ size = 600, delay = 0, speed = 40, x = "50%", y = "50%" }: { size?: number, delay?: number, speed?: number, x?: string, y?: string }) {
    return (
        <motion.div 
            animate={{ rotate: 360 }}
            transition={{ duration: speed, repeat: Infinity, ease: "linear", delay }}
            className="absolute border border-primary/5 rounded-full pointer-events-none z-0"
            style={{ 
                width: size, 
                height: size,
                top: `calc(${y} - ${size/2}px)`,
                left: `calc(${x} - ${size/2}px)`,
            }}
        >
            <div className="absolute -top-1 left-1/2 w-1.5 h-1.5 bg-primary/40 rounded-full" />
        </motion.div>
    );
}

function DataStreamer({ y = "0%", delay = 0, speed = 10 }: { y?: string, delay?: number, speed?: number }) {
    return (
        <motion.div 
            initial={{ x: "-50%" }}
            animate={{ x: "150%" }}
            transition={{ duration: speed, repeat: Infinity, ease: "linear", delay }}
            className="absolute left-0 w-96 h-[1px] bg-gradient-to-r from-transparent via-primary/20 to-transparent pointer-events-none z-0"
            style={{ top: y }}
        />
    )
}

function CoordinateTag({ x, y, delay, content }: { x: string, y: string, delay: number, content: string }) {
    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: [0.05, 0.15, 0.05] }}
            transition={{ duration: 4, repeat: Infinity, delay }}
            className="absolute font-mono text-[8px] text-primary/40 tracking-[0.2em] pointer-events-none z-0"
            style={{ left: x, top: y }}
        >
            {content}
        </motion.div>
    )
}

function GridBackground() {
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 5000], [0, -800]);
  
  return (
    <div className="absolute inset-0 z-0 opacity-10 pointer-events-none overflow-hidden">
      <motion.div style={{ y }} className="absolute inset-0 cyber-grid" />
      <div className="absolute inset-0 bg-gradient-to-b from-[#020202] via-transparent to-[#020202]" />
    </div>
  );
}

// --- MAIN PAGE ---

export default function Home() {
  const { scrollYProgress } = useScroll();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);
  
  const heroRotateX = useTransform(scrollYProgress, [0, 0.1], [0, 8]);
  const heroScale = useTransform(scrollYProgress, [0, 0.1], [1, 0.95]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.1], [1, 0.8]);
  const smoothHeroRotateX = useSpring(heroRotateX, { damping: 25, stiffness: 120 });
  const smoothHeroScale = useSpring(heroScale, { damping: 25, stiffness: 120 });

  // Generate background elements ONLY on the client to avoid hydration mismatch
  const backgroundElements = useMemo(() => {
    if (!mounted) return [];
    
    const icons = [
        Hexagon, Cpu, Database, Atom, Satellite, Target, 
        Binary, Fingerprint, Dna, Crosshair, MapPin, Radio
    ];
    return Array.from({ length: 45 }).map((_, i) => ({
        icon: icons[i % icons.length],
        x: `${Math.random() * 100}%`,
        y: `${Math.random() * 100}%`,
        size: 40 + Math.random() * 120,
        delay: Math.random() * 8,
        duration: 12 + Math.random() * 18,
        opacity: 0.04 + Math.random() * 0.06
    }));
  }, [mounted]);

  const dataStreamers = useMemo(() => {
    if (!mounted) return [];
    return Array.from({ length: 15 }).map((_, i) => ({
        y: `${(i / 15) * 100}%`,
        delay: Math.random() * 10,
        speed: 8 + Math.random() * 15
    }));
  }, [mounted]);

  const coordinateTags = useMemo(() => {
    if (!mounted) return [];
    return Array.from({ length: 30 }).map((_, i) => ({
        x: `${Math.random() * 100}%`,
        y: `${Math.random() * 100}%`,
        delay: Math.random() * 5,
        lat: Math.random().toFixed(4),
        lng: Math.random().toFixed(4)
    }));
  }, [mounted]);

  return (
    <div className="bg-[#020202] text-white selection:bg-primary/30 selection:text-white min-h-screen relative overflow-x-hidden transition-all duration-700">
      <GridBackground />
      
      {/* BRAND NAVIGATION HUD */}
      <nav className="fixed top-0 inset-x-0 z-[100] px-6 py-8 flex justify-between items-center pointer-events-none">
          <motion.div 
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            className="flex items-center gap-4 pointer-events-auto group cursor-pointer"
          >
             <div className="h-12 w-12 rounded-xl bg-white text-black flex items-center justify-center font-black text-2xl shadow-[0_0_30px_rgba(255,255,255,0.2)] group-hover:rotate-12 transition-all">F</div>
             <span className="text-3xl font-black italic tracking-tighter holographic-text uppercase">FitTrack</span>
          </motion.div>
          
          <div className="hidden lg:flex items-center gap-8 pointer-events-auto">
             <Link href="/login" className="px-8 py-3 glass-3d border-white/5 bg-white/5 rounded-xl text-[10px] font-black uppercase tracking-[0.3em] hover:bg-primary hover:text-white transition-all">INIT_SESSION</Link>
          </div>
      </nav>

      {/* RICH BACKGROUND DEPLOYMENT - Only active after client mount */}
      <AnimatePresence>
        {mounted && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 z-0 pointer-events-none overflow-hidden h-full"
          >
              {/* Orbital Architecture */}
              <OrbitalRing size={1000} speed={80} x="20%" y="15%" />
              <OrbitalRing size={1500} speed={120} x="80%" y="45%" delay={5} />
              <OrbitalRing size={1200} speed={100} x="40%" y="75%" delay={2} />
              <OrbitalRing size={900} speed={60} x="70%" y="85%" />

              {/* Randomized Tactical Mesh */}
              {backgroundElements.map((el, i) => (
                <FloatingObject key={i} {...el} />
              ))}

              {/* Kinetic Data Streamers */}
              {dataStreamers.map((ds, i) => (
                <DataStreamer key={i} {...ds} />
              ))}

              {/* Geo-Location Tags */}
              {coordinateTags.map((tag, i) => (
                <CoordinateTag 
                    key={i} 
                    x={tag.x} 
                    y={tag.y} 
                    delay={tag.delay} 
                    content={`[${tag.lat}°N, ${tag.lng}°E]`}
                />
              ))}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
         <div className="absolute right-6 top-6 lg:right-16 lg:top-16 flex flex-col items-end gap-2">
            <span className="text-[9px] font-mono text-primary font-black animate-pulse tracking-[0.3em]">GEOSPATIAL_SYNC_ACTIVE</span>
            <div className="h-[1px] w-32 bg-primary/20 relative overflow-hidden">
               <motion.div animate={{ left: ["-100%", "200%"] }} transition={{ duration: 3, repeat: Infinity }} className="absolute inset-y-0 w-20 bg-primary/60" />
            </div>
         </div>
      </div>

      {/* --- HERO SECTION --- */}
      <section className="relative min-h-screen flex items-center justify-center py-20 px-6 overflow-hidden perspective-2000">
        <div className="absolute inset-0 z-0">
          <AntiGravityCanvas />
          <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/40 to-black/80 backdrop-blur-[1px]" />
        </div>

        <motion.div 
          style={{ rotateX: smoothHeroRotateX, scale: smoothHeroScale, opacity: heroOpacity }}
          className="relative z-10 max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-16 items-center preserve-3d"
        >
           <motion.div 
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-8 flex flex-col items-center lg:items-start text-center lg:text-left space-y-12"
           >
              <div className="space-y-8 lg:border-l lg:border-primary/40 lg:pl-16 relative">
                 <motion.div className="inline-flex items-center gap-4 px-6 py-2 rounded-full glass-3d border-primary/30 bg-primary/10 text-primary text-[10px] font-black uppercase tracking-[0.5em] shadow-[0_0_30px_rgba(66,133,244,0.1)]">
                    <div className="w-2 h-2 rounded-full bg-primary animate-ping" />
                    Protocol_01: FitTrack // Operational_Nexus
                 </motion.div>
                 
                 <h1 className="text-6xl sm:text-8xl md:text-9xl lg:text-[11.5rem] font-black tracking-tighter italic leading-[0.75] uppercase transition-all select-none">
                    <motion.span whileHover={{ x: 20, color: "#4285F4" }} className="block text-white">DOMINATE</motion.span>
                    <motion.span whileHover={{ x: -20, scale: 1.02 }} className="block holographic-text mt-4 skew-x-[-10deg]">THE_MESH.</motion.span>
                 </h1>
                 
                 <p className="text-base sm:text-lg lg:text-2xl text-white/50 leading-relaxed max-w-2xl font-medium tracking-tight mx-auto lg:mx-0">
                    Transmute every physical heartbeat into <span className="text-primary font-black italic brightness-125">GEOPOLITICAL_POWER.</span> Your movement is our currency.
                 </p>
              </div>

              <div className="flex flex-wrap justify-center lg:justify-start gap-12 lg:gap-24 lg:pl-16">
                 <StatItem label="OPERATIVES" value="2.4M" delay={0.1} />
                 <StatItem label="SECTORS" value="842K" delay={0.2} />
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-8 lg:pl-16 w-full sm:w-auto relative z-30">
                 <Link href="/login" className="w-full sm:w-auto">
                    <motion.div whileHover={{ scale: 1.05 }} className="px-12 lg:px-20 py-6 lg:py-8 glass-3d bg-primary text-white font-black text-xl lg:text-2xl italic tracking-tighter rounded-[2.5rem] shadow-[0_0_60px_rgba(66,133,244,0.4)] flex items-center justify-center gap-6 group cursor-pointer overflow-hidden relative">
                       <span className="relative z-10 flex items-center gap-6">
                         INIT_DOMAIN_SYNC
                         <ArrowRight className="group-hover:translate-x-4 transition-transform duration-500" />
                       </span>
                       <div className="absolute inset-0 bg-white/20 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
                    </motion.div>
                 </Link>
              </div>
           </motion.div>

           <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} className="lg:col-span-4 hidden lg:block preserve-3d group">
              <div className="glass-3d p-10 rounded-[4rem] bg-black/60 border-white/10 space-y-12 shadow-2xl transition-all duration-700 group-hover:border-primary/30">
                  <div className="flex justify-between items-start">
                    <div className="space-y-2">
                      <p className="text-[10px] font-mono tracking-[0.5em] text-primary font-black uppercase">TACTICAL_FEED</p>
                      <h3 className="text-4xl font-black italic text-white uppercase tracking-tighter holographic-text">ENCRYPTED</h3>
                    </div>
                    <Radio size={32} className="text-primary animate-pulse" />
                  </div>
                  
                  <div className="h-64 rounded-[3rem] bg-black/80 border border-white/5 flex flex-col items-center justify-center relative overflow-hidden group/inner shadow-inner">
                    <div className="absolute inset-0 cyber-grid opacity-30" />
                    <motion.div animate={{ rotate: 360 }} transition={{ duration: 25, repeat: Infinity, ease: "linear" }} className="relative z-10 p-6">
                      <Globe size={100} className="text-primary/40" />
                    </motion.div>
                  </div>
              </div>
           </motion.div>
        </motion.div>
      </section>

      {/* --- FEATURE DEPLOYMENT --- */}
      <section className="relative z-10 py-48 px-6 border-t border-white/5">
        <div className="max-w-7xl mx-auto space-y-32">
            <div className="text-center space-y-8">
                <h2 className="text-6xl md:text-9xl font-black tracking-tighter italic uppercase leading-none">
                    Tactical<br/>
                    <span className="holographic-text skew-x-[-12deg]">Protocols.</span>
                </h2>
                <div className="h-[2px] w-48 bg-gradient-to-r from-transparent via-primary/50 to-transparent mx-auto" />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
                <FeatureCard icon={Zap} title="TELEMETRY" desc="GPS-locking sequences map physical exertion to hyper-fidelity digital territories." delay={0.1} />
                <FeatureCard icon={Shield} title="ENCRYPTION" desc="Proprietary anti-spoof algorithms secure your domain against identity theft." delay={0.2} />
                <FeatureCard icon={Globe} title="MESH_NET" desc="Synchronized network spanning all active nodes for real-time global dominance." delay={0.3} />
                <FeatureCard icon={Power} title="ALPHA_CORE" desc="Built on strategic Next.js 15 kernels for unparalleled low-latency interactions." delay={0.4} />
            </div>
        </div>
      </section>

      {/* --- INTERACTIVE MESH STATS --- */}
      <section className="relative z-10 py-48 px-6 bg-white/[0.01] border-y border-white/5">
         <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-24 items-center">
            <div className="lg:col-span-2 space-y-16">
               <h3 className="text-4xl md:text-6xl font-black italic tracking-tighter uppercase holographic-text">Mesh_Network_Latency</h3>
               <div className="space-y-12">
                  <StatBar label="Sector_01 [Tokyo]" value="8.4ms" progress="92%" color="bg-primary" />
                  <StatBar label="Sector_04 [NYC]" value="12.7ms" progress="74%" color="bg-blue-500" />
                  <StatBar label="Sector_09 [LDN]" value="9.1ms" progress="85%" color="bg-purple-500" />
               </div>
            </div>
            
            <div className="glass-3d p-16 rounded-[4rem] border-white/10 text-center space-y-8 group overflow-hidden relative">
               <div className="w-32 h-32 rounded-full glass-3d border-primary/40 flex items-center justify-center text-primary mx-auto shadow-[0_0_50px_rgba(66,133,244,0.2)] group-hover:scale-110 transition-transform">
                  <Activity size={64} className="animate-pulse" />
               </div>
               <h3 className="text-5xl font-black italic holographic-text uppercase">EXCELLENT</h3>
            </div>
         </div>
      </section>

      {/* --- ULTIMATE CTA --- */}
      <section className="relative z-10 py-64 px-6 text-center">
        <div className="relative z-10 max-w-6xl mx-auto space-y-16">
          <h2 className="text-6xl md:text-9xl lg:text-[12rem] font-black tracking-tighter italic uppercase leading-none">
            CLAIM YOUR<br/>
            <span className="holographic-text skew-x-[-8deg]">SECTOR.</span>
          </h2>
          
          <div className="flex flex-col sm:flex-row justify-center items-center gap-10 pt-16">
             <Link href="/login" className="w-full sm:w-auto">
               <motion.div whileHover={{ scale: 1.05, y: -5 }} className="px-16 py-8 bg-white text-black font-black text-2xl italic tracking-tighter uppercase rounded-[2.5rem] hover:bg-primary hover:text-white transition-all cursor-pointer shadow-2xl group relative overflow-hidden">
                 <span className="relative z-10">ENTER SIMULATION</span>
                 <div className="absolute inset-0 bg-primary translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
               </motion.div>
             </Link>
          </div>
        </div>
      </section>

      {/* --- FOOTER --- */}
      <footer className="relative z-10 py-32 px-6 border-t border-white/5 bg-black/95">
         <div className="max-w-7xl mx-auto flex flex-col gap-24">
            <div className="flex flex-col md:flex-row justify-between items-start gap-16">
               <div className="flex flex-col gap-8">
                  <div className="flex items-center gap-6 group cursor-pointer">
                     <div className="h-16 w-16 flex items-center justify-center rounded-2xl bg-white text-black font-black text-4xl">F</div>
                     <span className="text-4xl font-black italic text-white uppercase tracking-tighter group-hover:holographic-text transition-all">FitTrack</span>
                  </div>
               </div>
               
               <div className="grid grid-cols-2 md:grid-cols-3 gap-20">
                  <FooterLinks title="SYSTEM" links={["Status", "Specs", "latency"]} />
                  <FooterLinks title="DOMAIN" links={["Nodes", "Clusters", "Mesh"]} />
                  <FooterLinks title="SECURE" links={["Privacy", "handshake", "Alpha"]} />
               </div>
            </div>
         </div>
      </footer>
    </div>
  );
}

// --- SUB-COMPONENTS ---

function StatItem({ label, value, delay }: { label: string, value: string, delay: number }) {
    return (
        <motion.div initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay, duration: 1 }} className="flex flex-col items-center lg:items-start group">
            <span className="text-6xl md:text-8xl font-black tracking-tighter italic text-white group-hover:holographic-text transition-all leading-none">{value}</span>
            <span className="text-[12px] uppercase tracking-[0.4em] font-black text-white/30 group-hover:text-white/60 mt-2 transition-colors">{label}</span>
        </motion.div>
    )
}

function FeatureCard({ icon: Icon, title, desc, delay }: { icon: any, title: string, desc: string, delay: number }) {
    return (
        <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-100px" }} transition={{ delay, duration: 1 }} className="h-full">
            <motion.div
              whileHover={{ y: -20, scale: 1.05 }}
              whileTap={{ scale: 0.98 }}
              className={cn(
                "p-10 rounded-[3.5rem] border border-white/5 bg-white/[0.01] glass-3d backdrop-blur-3xl transition-all hover:bg-white/[0.05] hover:border-primary/40 group relative overflow-hidden flex flex-col justify-end min-h-[340px] perspective-1000 preserve-3d h-full shadow-2xl",
                delay % 2 === 0 ? "animate-float" : "animate-float [animation-delay:2s]"
              )}
            >
                <div className="absolute top-10 right-10 text-primary/20 group-hover:text-primary transition-all duration-700 group-hover:rotate-[15deg] group-hover:scale-125">
                  <Icon size={56} />
                </div>
                <div className="space-y-4 relative z-10 translate-z-10">
                  <h3 className="font-black text-2xl lg:text-3xl tracking-tighter group-hover:text-primary transition-colors uppercase italic">{title}</h3>
                  <p className="text-[11px] text-white/30 leading-relaxed font-mono font-black uppercase tracking-[0.2em] group-hover:text-white/60 transition-colors">{desc}</p>
                </div>
                <div className="absolute top-6 left-6 text-[8px] font-mono font-black text-white/10 uppercase tracking-[0.5em] group-hover:text-primary/40">PROTOCOL_V.{delay * 10}</div>
                <div className="absolute inset-0 bg-gradient-to-t from-primary/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
            </motion.div>
        </motion.div>
    )
}

function StatBar({ label, value, progress, color }: { label: string, value: string, progress: string, color: string }) {
  return (
    <motion.div initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} className="space-y-4 group">
      <div className="flex justify-between font-mono text-[11px] text-white/30 uppercase tracking-[0.5em] font-black">
        <span>{label}</span>
        <span className="text-white group-hover:text-primary transition-colors">{value}</span>
      </div>
      <div className="h-[6px] w-full bg-white/5 rounded-full overflow-hidden p-[1px]">
        <motion.div initial={{ width: 0 }} whileInView={{ width: progress }} transition={{ duration: 2 }} className={cn("h-full rounded-full shadow-[0_0_20px_rgba(66,133,244,0.5)] transition-all", color)} />
      </div>
    </motion.div>
  );
}

function FooterLinks({ title, links }: { title: string, links: string[] }) {
  return (
    <div className="space-y-8">
      <h4 className="text-[12px] font-black font-mono tracking-[0.8em] text-primary uppercase italic">{title}</h4>
      <ul className="space-y-4">
        {links.map(link => (
          <li key={link}>
            <a href="#" className="text-white/30 hover:text-white transition-colors text-sm font-medium uppercase tracking-widest">{link}</a>
          </li>
        ))}
      </ul>
    </div>
  );
}
