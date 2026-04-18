"use client";

import { LoginForm } from "@/components/auth/login-form";
import { AntiGravityCanvas } from "@/components/ui/particle-effect-for-hero";

export default function LoginPage() {
  return (
    <div className="relative min-h-screen w-full bg-black overflow-hidden">
      {/* Absolute background spanning the whole page */}
      <div className="absolute inset-0 z-0 opacity-40">
        <AntiGravityCanvas />
      </div>

      <div className="relative z-10 flex min-h-screen">
        {/* Left Panel: Login Form */}
        <div className="flex w-full flex-col justify-center px-4 md:w-1/2 lg:px-20 xl:px-32">
          <div className="mx-auto w-full max-w-sm">
            <div className="mb-8 flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-black font-bold text-xl">
                F
              </div>
              <span className="text-2xl font-bold tracking-tight text-white">FitTrack</span>
            </div>
            <LoginForm />
          </div>
        </div>

        {/* Right Panel: Branded Showcase Content */}
        <div className="hidden w-1/2 flex-col items-center justify-center p-12 text-center md:flex">
          <div className="max-w-md rounded-2xl border border-white/20 bg-black/40 p-10 backdrop-blur-xl">
             <h2 className="mb-4 text-4xl font-bold text-white tracking-tight">Join the Movement</h2>
             <p className="text-lg text-white/70 leading-relaxed italic">
                Track your real-world activity and claim territories in our global gamified fitness universe.
             </p>
             <div className="mt-8 h-1 w-20 bg-[#4285F4] mx-auto rounded-full" />
          </div>
        </div>
      </div>
    </div>
  );
}
