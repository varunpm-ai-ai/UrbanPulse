'use client';

import Link from 'next/link';
import { MarketingNavbar } from '@/components/marketing/MarketingNavbar';
import { MarketingFooter } from '@/components/marketing/MarketingFooter';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Navigation,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Zap,
  Activity,
  MapPin,
  Clock,
  Layers,
  Building2,
  Users,
  CheckCircle2,
  Radio,
  Bike,
  Route,
  TrendingUp,
} from 'lucide-react';
import { ROUTES } from '@/constants/routes';
import { MOCK_ROUTES } from '@/constants/mock-data';
import { useState } from 'react';

export default function LandingPage() {
  const [selectedDemoRouteIndex, setSelectedDemoRouteIndex] = useState(0);
  const activeRoute = MOCK_ROUTES[selectedDemoRouteIndex];

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <MarketingNavbar />

      <main className="flex-1">
        {/* HERO SECTION */}
        <section className="relative overflow-hidden pt-12 pb-20 md:pt-20 md:pb-28 border-b border-border/40">
          {/* Subtle background glow */}
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-emerald-500/10 blur-[120px] rounded-full pointer-events-none" />
          <div className="absolute top-1/3 right-10 w-[400px] h-[250px] bg-cyan-500/10 blur-[100px] rounded-full pointer-events-none" />

          <div className="container mx-auto max-w-7xl px-4 sm:px-6 relative z-10">
            <div className="text-center max-w-3xl mx-auto space-y-6">
              <Badge variant="outline" className="px-4 py-1.5 rounded-full border-emerald-500/30 bg-emerald-500/10 text-emerald-500 text-xs font-semibold gap-2 animate-bounce">
                <Sparkles className="h-3.5 w-3.5" /> UrbanPulse Engine 2.0 Live
              </Badge>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.15]">
                Intelligent Multi-Tenant <br />
                <span className="bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-500 bg-clip-text text-transparent">
                  Bike Routing & Traffic Control
                </span>
              </h1>

              <p className="text-lg sm:text-xl text-muted-foreground leading-relaxed">
                Empower urban transit fleets, city authorities, and micro-mobility operators with real-time Socket.IO traffic telemetry, dedicated green-path routing, and multi-tenant security.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
                <Link href={ROUTES.REGISTER_TENANT}>
                  <Button size="lg" className="h-12 px-8 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-base shadow-lg shadow-emerald-600/20 gap-2 w-full sm:w-auto">
                    Deploy Tenant Platform <ArrowRight className="h-5 w-5" />
                  </Button>
                </Link>
                <Link href={ROUTES.LOGIN}>
                  <Button size="lg" variant="outline" className="h-12 px-8 rounded-xl font-medium text-base w-full sm:w-auto">
                    Try Interactive Demo
                  </Button>
                </Link>
              </div>

              <div className="pt-6 flex flex-wrap items-center justify-center gap-6 text-xs text-muted-foreground">
                <span className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-emerald-500" /> Multi-Tenant Isolation</span>
                <span className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-emerald-500" /> Realtime Socket.IO Events</span>
                <span className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-emerald-500" /> Dedicated Cycling Safety Index</span>
              </div>
            </div>

            {/* INTERACTIVE DEMO PREVIEW CARD */}
            <div className="mt-14 max-w-5xl mx-auto">
              <Card className="border-border/60 shadow-2xl bg-card/90 backdrop-blur-xl overflow-hidden rounded-2xl">
                <div className="border-b border-border/50 bg-muted/40 px-6 py-4 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="flex gap-1.5">
                      <div className="h-3 w-3 rounded-full bg-red-500/80" />
                      <div className="h-3 w-3 rounded-full bg-amber-500/80" />
                      <div className="h-3 w-3 rounded-full bg-emerald-500/80" />
                    </div>
                    <span className="text-xs font-mono text-muted-foreground">urbanpulse-routing-gateway.internal v2.4</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {MOCK_ROUTES.map((rt, idx) => (
                      <button
                        key={rt.id}
                        onClick={() => setSelectedDemoRouteIndex(idx)}
                        className={`px-3 py-1 text-xs rounded-lg font-medium transition-all ${
                          selectedDemoRouteIndex === idx
                            ? 'bg-emerald-500 text-white font-semibold shadow-xs'
                            : 'bg-muted text-muted-foreground hover:text-foreground'
                        }`}
                      >
                        {rt.preferenceType.replace('_', ' ').toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>

                <CardContent className="p-6 md:p-8">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Left: Route Metrics */}
                    <div className="space-y-4">
                      <div className="space-y-1">
                        <Badge variant="success" className="mb-1">
                          {activeRoute.safetyScore}% Safety Score
                        </Badge>
                        <h3 className="text-xl font-bold text-foreground">{activeRoute.name}</h3>
                        <p className="text-xs text-muted-foreground">Optimized for dedicated bike paths & low elevation stress.</p>
                      </div>

                      <div className="grid grid-cols-2 gap-3 pt-2">
                        <div className="p-3 rounded-xl bg-muted/50 border border-border/50">
                          <span className="text-[11px] text-muted-foreground font-medium block">Distance</span>
                          <span className="text-lg font-bold text-foreground">{activeRoute.distanceKm} km</span>
                        </div>
                        <div className="p-3 rounded-xl bg-muted/50 border border-border/50">
                          <span className="text-[11px] text-muted-foreground font-medium block">ETA</span>
                          <span className="text-lg font-bold text-emerald-500">{activeRoute.durationMinutes} min</span>
                        </div>
                        <div className="p-3 rounded-xl bg-muted/50 border border-border/50">
                          <span className="text-[11px] text-muted-foreground font-medium block">Protected Bike Lane</span>
                          <span className="text-lg font-bold text-foreground">{activeRoute.bikeLanePercentage}%</span>
                        </div>
                        <div className="p-3 rounded-xl bg-muted/50 border border-border/50">
                          <span className="text-[11px] text-muted-foreground font-medium block">Traffic Delay</span>
                          <span className="text-lg font-bold text-cyan-500">+{activeRoute.trafficDelayMinutes} min</span>
                        </div>
                      </div>

                      <Link href={ROUTES.ROUTE_PLANNER} className="block pt-2">
                        <Button className="w-full bg-primary justify-between rounded-xl">
                          Launch Live Route Planner <ArrowRight className="h-4 w-4" />
                        </Button>
                      </Link>
                    </div>

                    {/* Right: Mock Interactive Map Visualizer */}
                    <div className="md:col-span-2 relative min-h-[280px] rounded-xl overflow-hidden border border-border/60 bg-slate-950 flex flex-col justify-between p-4 text-slate-200">
                      {/* Grid overlay background */}
                      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:2rem_2rem] opacity-40" />

                      {/* Header status */}
                      <div className="relative z-10 flex items-center justify-between">
                        <div className="flex items-center gap-2 bg-slate-900/90 border border-slate-800 px-3 py-1.5 rounded-lg text-xs font-mono">
                          <Radio className="h-3.5 w-3.5 text-emerald-400 animate-pulse" />
                          <span>Socket.IO Feed: NYC Zone 14</span>
                        </div>
                        <div className="bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 px-2.5 py-1 rounded-lg text-xs font-semibold">
                          Optimal Path Ready
                        </div>
                      </div>

                      {/* Route Path Graphic */}
                      <div className="relative z-10 my-auto py-6 flex items-center justify-between px-8">
                        <div className="flex flex-col items-center">
                          <div className="h-10 w-10 rounded-full bg-emerald-500/20 border-2 border-emerald-500 flex items-center justify-center text-emerald-400 shadow-lg shadow-emerald-500/30">
                            <MapPin className="h-5 w-5" />
                          </div>
                          <span className="text-[11px] font-semibold mt-1">Financial District</span>
                        </div>

                        {/* Animated Polyline representation */}
                        <div className="flex-1 mx-4 relative">
                          <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                            <div className="h-full bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-400 w-full animate-pulse" />
                          </div>
                          <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-slate-900 border border-emerald-500/40 text-emerald-400 text-[10px] font-mono px-2 py-0.5 rounded-full">
                            Greenway Path
                          </div>
                        </div>

                        <div className="flex flex-col items-center">
                          <div className="h-10 w-10 rounded-full bg-cyan-500/20 border-2 border-cyan-500 flex items-center justify-center text-cyan-400 shadow-lg shadow-cyan-500/30">
                            <Navigation className="h-5 w-5" />
                          </div>
                          <span className="text-[11px] font-semibold mt-1">Midtown Hub</span>
                        </div>
                      </div>

                      {/* Footer turn hint */}
                      <div className="relative z-10 bg-slate-900/90 border border-slate-800 px-4 py-2.5 rounded-xl text-xs flex items-center justify-between">
                        <span className="text-slate-300 font-medium">Turn-by-Turn: Hudson River Park Greenway Path</span>
                        <span className="text-emerald-400 font-mono font-semibold">95% Dedicated Bike Lane</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* METRICS STATS BAR */}
        <section className="py-12 bg-muted/30 border-b border-border/40">
          <div className="container mx-auto max-w-7xl px-4 sm:px-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
              <div className="p-4 space-y-1">
                <span className="text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight">140+</span>
                <span className="text-xs sm:text-sm font-medium text-muted-foreground block">Active Fleet Tenants</span>
              </div>
              <div className="p-4 space-y-1">
                <span className="text-3xl sm:text-4xl font-extrabold text-emerald-500 tracking-tight">2.4M</span>
                <span className="text-xs sm:text-sm font-medium text-muted-foreground block">Kilometers Navigated</span>
              </div>
              <div className="p-4 space-y-1">
                <span className="text-3xl sm:text-4xl font-extrabold text-cyan-500 tracking-tight">&lt; 18ms</span>
                <span className="text-xs sm:text-sm font-medium text-muted-foreground block">Route Calculation Latency</span>
              </div>
              <div className="p-4 space-y-1">
                <span className="text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight">99.98%</span>
                <span className="text-xs sm:text-sm font-medium text-muted-foreground block">API Gateway Uptime</span>
              </div>
            </div>
          </div>
        </section>

        {/* FEATURES SHOWCASE */}
        <section className="py-20 md:py-28">
          <div className="container mx-auto max-w-7xl px-4 sm:px-6 space-y-16">
            <div className="text-center max-w-2xl mx-auto space-y-3">
              <Badge variant="outline" className="text-xs uppercase tracking-wider font-semibold text-emerald-500">Architecture & Features</Badge>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">Engineered for Next-Gen Mobility</h2>
              <p className="text-muted-foreground text-base">A complete microservice ecosystem delivering real-time route optimization and tenant governance.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {/* Feature 1 */}
              <Card className="border-border/60 hover:border-emerald-500/50 transition-all duration-300 shadow-sm hover:shadow-md group">
                <CardContent className="p-6 space-y-4">
                  <div className="h-12 w-12 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Building2 className="h-6 w-6" />
                  </div>
                  <h3 className="text-xl font-bold text-foreground">Multi-Tenant Isolation</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Isolated data models and custom domain scoping for each tenant organization. Manage riders, dispatchers, and custom maps with enterprise RBAC.
                  </p>
                </CardContent>
              </Card>

              {/* Feature 2 */}
              <Card className="border-border/60 hover:border-cyan-500/50 transition-all duration-300 shadow-sm hover:shadow-md group">
                <CardContent className="p-6 space-y-4">
                  <div className="h-12 w-12 rounded-xl bg-cyan-500/10 text-cyan-500 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Radio className="h-6 w-6" />
                  </div>
                  <h3 className="text-xl font-bold text-foreground">Realtime Socket.IO Telemetry</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Sub-second WebSocket events for road closures, traffic congestion, and active rider location streams without polling overhead.
                  </p>
                </CardContent>
              </Card>

              {/* Feature 3 */}
              <Card className="border-border/60 hover:border-amber-500/50 transition-all duration-300 shadow-sm hover:shadow-md group">
                <CardContent className="p-6 space-y-4">
                  <div className="h-12 w-12 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Bike className="h-6 w-6" />
                  </div>
                  <h3 className="text-xl font-bold text-foreground">Cycling-First Route Scoring</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Algorithms prioritizing dedicated cycle tracks, low elevation grades, paved paths, and safer intersections for reduced rider fatigue.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* CTA BANNER */}
        <section className="py-16 bg-gradient-to-br from-emerald-950 via-slate-900 to-cyan-950 text-white relative overflow-hidden">
          <div className="container mx-auto max-w-5xl px-4 text-center space-y-6 relative z-10">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">Ready to transform your urban bike transit fleet?</h2>
            <p className="text-slate-300 text-base max-w-2xl mx-auto">
              Launch your tenant workspace in under 2 minutes. Free trial included with full API Gateway & Socket.IO access.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
              <Link href={ROUTES.REGISTER_TENANT}>
                <Button size="lg" className="h-12 px-8 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold text-base shadow-lg">
                  Deploy Tenant Platform Now
                </Button>
              </Link>
              <Link href={ROUTES.CONTACT}>
                <Button size="lg" variant="outline" className="h-12 px-8 rounded-xl border-slate-700 text-white hover:bg-slate-800 font-medium">
                  Contact Enterprise Sales
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <MarketingFooter />
    </div>
  );
}
