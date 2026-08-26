'use client';

import { AppShell } from '@/layouts/AppShell';
import { UrbanMapWrapper } from '@/components/map/UrbanMapWrapper';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useNavigationStore } from '@/store/navigationStore';
import { useRouteStore } from '@/store/routeStore';
import { useTrafficStore } from '@/store/trafficStore';
import { ROUTES } from '@/constants/routes';
import { formatDistance, formatDuration, formatSpeed } from '@/utils/formatters';
import {
  Navigation2,
  Volume2,
  VolumeX,
  Pause,
  Play,
  Square,
  RotateCcw,
  AlertTriangle,
  ArrowRight,
  ArrowLeft,
  Compass,
  Radio,
  Clock,
  MapPin,
  CheckCircle2,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

export default function LiveNavigationPage() {
  const router = useRouter();
  const {
    isActive,
    isPaused,
    currentRoute,
    currentStepIndex,
    currentLocation,
    speedKmh,
    remainingDistanceKm,
    remainingDurationMinutes,
    voiceMuted,
    startNavigation,
    stopNavigation,
    togglePause,
    nextStep,
    previousStep,
    toggleVoice,
  } = useNavigationStore();

  const { selectedRoute } = useRouteStore();
  const { incidents } = useTrafficStore();

  const activeRoute = currentRoute || selectedRoute;
  const currentStep = activeRoute?.instructions[currentStepIndex] || activeRoute?.instructions[0];

  // Auto start navigation if not active but route selected
  useEffect(() => {
    if (!isActive && activeRoute) {
      startNavigation(activeRoute);
    }
  }, [isActive, activeRoute, startNavigation]);

  const handleEndNavigation = () => {
    stopNavigation();
    toast.info('Navigation session ended.');
    router.push(ROUTES.ROUTE_PLANNER);
  };

  const handleRecalculate = () => {
    toast.success('Route recalculated! Avoiding upcoming traffic congestion.');
  };

  return (
    <AppShell>
      <div className="relative h-[calc(100vh-6rem)] w-full flex flex-col rounded-2xl overflow-hidden border border-border/50">
        {/* TOP FLOATING NAVIGATION HUD BANNER */}
        <div className="absolute top-4 left-4 right-4 z-[400] max-w-2xl mx-auto space-y-2">
          {/* Turn Instruction Header */}
          <div className="bg-slate-900/95 backdrop-blur-md border border-slate-800 text-white rounded-2xl p-4 shadow-2xl flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-xl bg-emerald-500 text-slate-950 flex items-center justify-center font-bold shadow-lg shadow-emerald-500/30 shrink-0">
                <Navigation2 className="h-6 w-6 transform rotate-45" />
              </div>
              <div className="space-y-0.5 truncate">
                <div className="flex items-center gap-2">
                  <Badge variant="success" className="text-[10px] uppercase font-bold">
                    Step {currentStepIndex + 1} of {activeRoute?.instructions.length || 1}
                  </Badge>
                  <span className="text-xs text-slate-400 font-mono">
                    In {currentStep?.distanceMeters || 200}m
                  </span>
                </div>
                <h2 className="text-lg font-bold truncate">
                  {currentStep?.instruction || 'Head North on Greenway Bike Path'}
                </h2>
                <p className="text-xs text-slate-400 truncate">
                  Street: {currentStep?.streetName || 'Hudson River Greenway'}
                </p>
              </div>
            </div>

            {/* Voice Mute Button */}
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleVoice}
              className="h-10 w-10 rounded-xl bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 shrink-0"
              title={voiceMuted ? 'Unmute Voice Guidance' : 'Mute Voice Guidance'}
            >
              {voiceMuted ? <VolumeX className="h-5 w-5 text-red-400" /> : <Volume2 className="h-5 w-5 text-emerald-400" />}
            </Button>
          </div>

          {/* Realtime Alert Notice if incident exists on route */}
          {incidents.length > 0 && (
            <div className="bg-amber-500/90 text-slate-950 backdrop-blur-md px-4 py-2 rounded-xl text-xs font-semibold flex items-center justify-between shadow-lg animate-in slide-in-from-top-2">
              <span className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>Traffic Warning ahead on {incidents[0].affectedRoad}</span>
              </span>
              <button
                onClick={handleRecalculate}
                className="underline text-slate-950 font-bold hover:opacity-80"
              >
                Reroute Now
              </button>
            </div>
          )}
        </div>

        {/* MAIN FULL-SCREEN LEAFLET MAP */}
        <div className="flex-1 w-full h-full">
          <UrbanMapWrapper
            origin={activeRoute ? { lat: activeRoute.polyline[0][0], lng: activeRoute.polyline[0][1] } : null}
            destination={
              activeRoute
                ? {
                    lat: activeRoute.polyline[activeRoute.polyline.length - 1][0],
                    lng: activeRoute.polyline[activeRoute.polyline.length - 1][1],
                  }
                : null
            }
            routes={activeRoute ? [activeRoute] : []}
            selectedRoute={activeRoute}
            incidents={incidents}
            interactive={true}
          />
        </div>

        {/* BOTTOM FLOATING SPEEDOMETER & CONTROL HUD BAR */}
        <div className="absolute bottom-4 left-4 right-4 z-[400] max-w-3xl mx-auto space-y-2">
          <div className="bg-card/95 backdrop-blur-md border border-border/60 rounded-2xl p-4 shadow-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
            {/* Speed & ETA stats */}
            <div className="flex items-center gap-6 text-center sm:text-left">
              <div>
                <span className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground block">
                  Speed
                </span>
                <span className="text-2xl font-extrabold text-emerald-500 font-mono">
                  {formatSpeed(speedKmh)}
                </span>
              </div>
              <div className="h-8 w-px bg-border/60 hidden sm:block" />
              <div>
                <span className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground block">
                  Remaining Distance
                </span>
                <span className="text-lg font-bold text-foreground">
                  {remainingDistanceKm || activeRoute?.distanceKm || 8.4} km
                </span>
              </div>
              <div className="h-8 w-px bg-border/60 hidden sm:block" />
              <div>
                <span className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground block">
                  ETA
                </span>
                <span className="text-lg font-bold text-cyan-500">
                  {remainingDurationMinutes || activeRoute?.durationMinutes || 24} min
                </span>
              </div>
            </div>

            {/* Control Action Buttons */}
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={previousStep}
                disabled={currentStepIndex === 0}
                className="h-10 w-10 rounded-xl"
                title="Previous Step"
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>

              <Button
                variant="outline"
                size="icon"
                onClick={nextStep}
                disabled={!activeRoute || currentStepIndex >= activeRoute.instructions.length - 1}
                className="h-10 w-10 rounded-xl"
                title="Next Step"
              >
                <ArrowRight className="h-4 w-4" />
              </Button>

              <Button
                variant={isPaused ? 'default' : 'outline'}
                size="icon"
                onClick={togglePause}
                className="h-10 w-10 rounded-xl"
                title={isPaused ? 'Resume Navigation' : 'Pause Navigation'}
              >
                {isPaused ? <Play className="h-4 w-4 text-emerald-500" /> : <Pause className="h-4 w-4" />}
              </Button>

              <Button
                onClick={handleEndNavigation}
                className="bg-destructive hover:bg-destructive/90 text-white font-semibold text-xs h-10 px-4 rounded-xl gap-2"
              >
                <Square className="h-4 w-4 fill-current" /> End Trip
              </Button>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
