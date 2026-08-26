import Link from 'next/link';
import { Navigation, Bike, Radio, ShieldCheck } from 'lucide-react';
import { ROUTES } from '@/constants/routes';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-background text-foreground">
      {/* Left side: Premium Animated Brand Showcase */}
      <div className="relative hidden lg:flex flex-col justify-between p-12 bg-slate-950 text-white overflow-hidden border-r border-slate-800">
        {/* Ambient glow background */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-emerald-500/10 blur-[130px] rounded-full pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-cyan-500/10 blur-[100px] rounded-full pointer-events-none" />

        {/* Brand Header */}
        <div className="relative z-10">
          <Link href={ROUTES.HOME} className="flex items-center gap-2.5 group">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500 text-slate-950 font-bold shadow-lg transition-transform group-hover:scale-105">
              <Navigation className="h-5 w-5 fill-current" />
            </div>
            <span className="font-extrabold text-2xl tracking-tight">
              Urban<span className="text-emerald-400">Pulse</span>
            </span>
          </Link>
        </div>

        {/* Middle Feature Graphic */}
        <div className="relative z-10 space-y-6 max-w-md">
          <div className="inline-flex items-center gap-2 bg-slate-900 border border-slate-800 px-3.5 py-1.5 rounded-full text-xs font-mono text-emerald-400">
            <Radio className="h-3.5 w-3.5 animate-pulse" /> API Gateway Auth v2.0
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight leading-tight">
            Multi-Tenant Bike Routing & Fleet Intelligence
          </h2>
          <p className="text-slate-400 text-sm leading-relaxed">
            Securely authenticate into your organization workspace. Access real-time Socket.IO incident streams, rider dispatch, and cycling safety scores.
          </p>

          <div className="pt-4 grid grid-cols-2 gap-4 text-xs font-medium">
            <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center gap-2.5">
              <ShieldCheck className="h-5 w-5 text-emerald-400" />
              <span>JWT Refresh Token Protection</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center gap-2.5">
              <Bike className="h-5 w-5 text-cyan-400" />
              <span>Isolated Tenant Data</span>
            </div>
          </div>
        </div>

        {/* Footer info */}
        <div className="relative z-10 text-xs text-slate-500 flex items-center justify-between">
          <span>&copy; {new Date().getFullYear()} UrbanPulse Inc.</span>
          <span>End-to-End Encrypted Sessions</span>
        </div>
      </div>

      {/* Right side: Auth Form Container */}
      <div className="flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md space-y-6">
          {children}
        </div>
      </div>
    </div>
  );
}
