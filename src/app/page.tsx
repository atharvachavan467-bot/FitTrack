import FitTrackHero from "@/components/ui/particle-effect-for-hero";
import { Shield, Zap, Globe, Box } from "lucide-react";

export default function Home() {
  return (
    <main className="bg-black text-white selection:bg-[#4285F4] selection:text-white">
      {/* Hero Section */}
      <FitTrackHero />

      {/* Philosophy Section */}
      <section className="relative z-10 py-32 px-6 border-t border-white/5 bg-black">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-20 items-center">
            <div className="space-y-6">
                <h2 className="text-4xl md:text-6xl font-black tracking-tighter leading-none">
                    Digital Ownership<br/>
                    <span className="text-[#4285F4]">Physical Proof.</span>
                </h2>
                <p className="text-lg text-white/50 leading-relaxed max-w-lg">
                    FitTrack transforms your morning jog into a strategic maneuver. By utilizing verified GPS telemetry, we map your physical efforts onto a global canvas of digital territories.
                </p>
                <div className="flex gap-10 pt-4">
                    <StatItem label="Active Explorers" value="24.5k" />
                    <StatItem label="Cities Claimed" value="842" />
                </div>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <FeatureCard 
                    icon={Zap} 
                    title="Real-Time Sync" 
                    desc="Watch global boundaries shift as developers and designers compete for space." 
                />
                <FeatureCard 
                    icon={Shield} 
                    title="Anti-Spoof AI" 
                    desc="Our Python FastAPI backend filters out GPS spoofing to keep claims fair." 
                />
                <FeatureCard 
                    icon={Globe} 
                    title="Global Mesh" 
                    desc="Join a worldwide network of health-conscious tech explorers." 
                />
                <FeatureCard 
                    icon={Box} 
                    title="Open Logic" 
                    desc="Built with Next.js 14 and Mapbox for the ultimate performant web experience." 
                />
            </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 py-12 px-6 border-t border-white/5 bg-black/50 backdrop-blur-md">
         <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
            <div className="flex items-center gap-2">
                <div className="h-8 w-8 flex items-center justify-center rounded-lg bg-white text-black font-bold">F</div>
                <span className="font-bold tracking-tight">FitTrack</span>
            </div>
            <p className="text-xs text-white/20 uppercase tracking-[0.3em]">© 2026 Antigravity Labs. All territories reserved.</p>
            <div className="flex gap-6 text-white/40 text-sm">
                <a href="#" className="hover:text-white transition-colors">Privacy</a>
                <a href="#" className="hover:text-white transition-colors">OS License</a>
                <a href="#" className="hover:text-white transition-colors">API</a>
            </div>
         </div>
      </footer>
    </main>
  );
}

function StatItem({ label, value }: { label: string, value: string }) {
    return (
        <div className="flex flex-col">
            <span className="text-3xl font-black tracking-tighter">{value}</span>
            <span className="text-[10px] uppercase tracking-widest text-white/30">{label}</span>
        </div>
    )
}

function FeatureCard({ icon: Icon, title, desc }: { icon: any, title: string, desc: string }) {
    return (
        <div className="p-8 rounded-2xl border border-white/10 bg-white/[0.02] hover:bg-white/[0.05] transition-colors group">
            <Icon size={24} className="mb-4 text-[#4285F4] group-hover:scale-110 transition-transform" />
            <h3 className="font-bold mb-2">{title}</h3>
            <p className="text-sm text-white/40 leading-relaxed">{desc}</p>
        </div>
    )
}
