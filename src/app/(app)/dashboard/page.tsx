"use client";

import dynamic from "next/dynamic";

const LiveMap = dynamic(() => import("@/components/map/live-map").then((mod) => mod.LiveMap), {
  ssr: false,
  loading: () => (
    <div className="h-screen w-full bg-black flex items-center justify-center">
      <div className="text-[#4285F4] animate-pulse font-mono tracking-widest uppercase text-sm">
        Initializing Map Core...
      </div>
    </div>
  )
});

export default function Dashboard() {
  return (
    <div className="h-screen w-full relative">
      <LiveMap />
    </div>
  );
}
