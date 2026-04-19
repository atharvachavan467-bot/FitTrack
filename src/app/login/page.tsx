"use client";

import React, { useRef, useState, useEffect } from "react";
import { LoginForm } from "@/components/auth/login-form";
import { AntiGravityCanvas } from "@/components/ui/particle-effect-for-hero";
import { motion } from "framer-motion";
import { Globe, Shield, Activity, Zap } from "lucide-react";

// --- OUT OF THE BOX INTERACTIVE COMPONENTS ---

function MouseFollower() {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => setMousePos({ x: e.clientX, y: e.clientY });
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);
  return (
    <motion.div
      animate={{ x: mousePos.x - 12, y: mousePos.y - 12 }}
      transition={{ type: "spring", damping: 20, stiffness: 150, mass: 0.5 }}
      className="fixed top-0 left-0 w-6 h-6 border border-primary rounded-full pointer-events-none z-[100] mix-blend-difference hidden lg:block"
    />
  );
}

function MagneticButton({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const handleMouseMove = (e: React.MouseEvent) => {
    const { clientX, clientY } = e;
    const { left, top, width, height } = ref.current!.getBoundingClientRect();
    const x = clientX - (left + width / 2);
    const y = clientY - (top + height / 2);
    setPosition({ x: x * 0.3, y: y * 0.3 });
  };
  const handleMouseLeave = () => setPosition({ x: 0, y: 0 });
  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      animate={{ x: position.x, y: position.y }}
      transition={{ type: "spring", damping: 15, stiffness: 150, mass: 0.1 }}
      className="w-full"
    >
      {children}
    </motion.div>
  );
}

function Sphere3D() {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const handleMouseMove = (e: React.MouseEvent) => {
    const { clientX, clientY } = e;
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = (clientX - (left + width / 2)) / 10;
    const y = (clientY - (top + height / 2)) / 10;
    setMousePos({ x, y });
  };

  return (
    <div 
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setMousePos({ x: 0, y: 0 })}
      className="relative w-full h-full perspective-1000"
    >
      <motion.div 
        animate={{ 
          rotateY: mousePos.x, 
          rotateX: -mousePos.y,
        }}
        transition={{ type: "spring", damping: 20, stiffness: 100 }}
        className="w-full h-full relative preserve-3d"
      >
        <motion.div
           animate={{ rotateZ: 360 }}
           transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
           className="w-full h-full relative preserve-3d"
        >
          {[...Array(8)].map((_, i) => (
            <div 
              key={i}
              className="absolute inset-0 border border-primary/20 rounded-full"
              style={{ transform: `rotateY(${i * 22.5}deg)` }}
            />
          ))}
        </motion.div>
        <div className="absolute inset-0 bg-primary/10 rounded-full blur-2xl animate-pulse" />
      </motion.div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="relative min-h-screen w-full bg-[#030303] overflow-hidden flex items-center justify-center p-3 sm:p-6 perspective-2000">
      <MouseFollower />
      
      {/* Background Intelligence Layer */}
      <div className="absolute inset-0 z-0">
        <AntiGravityCanvas />
        <div className="absolute inset-0 bg-gradient-to-tr from-black via-transparent to-black opacity-80" />
        <div className="absolute inset-0 cyber-grid opacity-[0.05]" />
        
        {/* Animated HUD Rings */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px]">
           <motion.div 
             animate={{ rotate: 360 }}
             transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
             className="absolute inset-0 border border-white/5 rounded-full" 
           />
           <motion.div 
             animate={{ rotate: -360 }}
             transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
             className="absolute inset-10 border border-primary/10 rounded-full border-dashed" 
           />
        </div>
      </div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.8, rotateY: 20 }}
        animate={{ opacity: 1, scale: 1, rotateY: 0 }}
        transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 w-full max-w-5xl grid grid-cols-1 lg:grid-cols-2 gap-px bg-white/5 rounded-[2rem] sm:rounded-[3.5rem] border border-white/10 overflow-hidden glass-3d backdrop-blur-3xl shadow-[0_40px_100px_rgba(0,0,0,0.8)]"
      >
        {/* Left Side: Interactive Tactical Area */}
        <div className="hidden lg:flex flex-col justify-between p-16 relative bg-white/[0.01]">
           <div className="space-y-8 relative z-10">
              <div className="flex items-center gap-4">
                 <div className="h-16 w-16 flex items-center justify-center rounded-2xl bg-white text-black font-black text-3xl">F</div>
                 <div>
                    <h1 className="text-3xl font-black tracking-tighter italic">FITTRACK_OS</h1>
                    <p className="text-[10px] font-mono tracking-[0.4em] text-primary font-black uppercase">Core_System_Alpha</p>
                 </div>
              </div>
              
              <div className="space-y-4">
                 <h2 className="text-6xl font-black tracking-tighter italic leading-none holographic-text">BIO_SYNC.<br/>ACTIVE</h2>
                 <p className="text-sm text-white/30 font-medium leading-relaxed max-w-xs font-mono uppercase tracking-widest">
                    Place your credentials within the secure terminal. Handshake initiated...
                 </p>
              </div>
           </div>

           {/* Interactive Identity Sphere */}
           <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 pointer-events-none">
              <motion.div 
                animate={{ 
                  scale: [1, 1.1, 1],
                  opacity: [0.3, 0.6, 0.3]
                }}
                transition={{ duration: 4, repeat: Infinity }}
                className="absolute inset-0 bg-primary/20 blur-3xl rounded-full" 
              />
              <Sphere3D />
           </div>

           <div className="relative z-10 p-8 rounded-3xl bg-white/[0.02] border border-white/5 space-y-4">
              <div className="flex justify-between items-center text-[10px] font-mono font-black tracking-widest text-white/20 uppercase">
                 <span>Lat_Pulse</span>
                 <span className="text-primary italic animate-pulse">VERIFIED</span>
              </div>
              <div className="grid grid-cols-4 gap-2">
                 {[...Array(12)].map((_, i) => (
                    <motion.div 
                      key={i}
                      animate={{ height: [4, 12, 4], opacity: [0.2, 0.5, 0.2] }}
                      transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.1 }}
                      className="h-1 bg-primary rounded-full" 
                    />
                 ))}
              </div>
           </div>
        </div>

        {/* Right Side: Magnetic Terminal */}
        <div className="p-6 sm:p-10 md:p-16 lg:p-20 flex flex-col justify-center items-center bg-black/40 relative">
           <div className="absolute inset-0 scanline opacity-10 pointer-events-none" />
           <div className="w-full max-w-sm space-y-12 relative z-10">
              <div className="text-center space-y-2 lg:hidden">
                 <div className="h-12 w-12 mx-auto flex items-center justify-center rounded-xl bg-white text-black font-black text-2xl mb-4">F</div>
                 <h2 className="text-3xl font-black italic tracking-tighter">ACCESS_TERMINAL</h2>
              </div>

              <div className="relative group">
                 <div className="absolute -inset-8 bg-primary/20 blur-3xl rounded-full opacity-0 group-focus-within:opacity-100 transition-opacity" />
                 <MagneticButton>
                    <div className="glass-3d p-10 rounded-[2.5rem] bg-white/[0.01] border-white/5 relative hover:border-primary/40 transition-all duration-500">
                       <LoginForm />
                    </div>
                 </MagneticButton>
              </div>

              <div className="flex justify-between items-center px-6">
                 <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.5)]" />
                    <span className="text-[10px] uppercase font-mono text-white/30 tracking-widest font-black">Node_Secure</span>
                 </div>
                 <span className="text-[10px] uppercase font-mono text-white/30 tracking-widest font-black italic hover:text-primary transition-colors cursor-pointer underline-offset-4 hover:underline">RECOVER_DOMAIN</span>
              </div>
           </div>
        </div>
      </motion.div>
    </div>
  );
}
