'use client';

import { AppShell } from '@/layouts/AppShell';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { useAuthStore } from '@/store/authStore';
import { useRouteStore } from '@/store/routeStore';
import { useTrafficStore } from '@/store/trafficStore';
import { MOCK_SAVED_ROUTES, MOCK_ROUTES } from '@/constants/mock-data';
import { ROUTES } from '@/constants/routes';
import { formatDistance, formatDuration, formatTimeAgo } from '@/utils/formatters';
import {
  Navigation,
  Route,
  Bike,
  Activity,
  AlertTriangle,
  Zap,
  MapPin,
  Clock,
  ArrowRight,
  Bookmark,
  Building2,
  TrendingUp,
  ShieldCheck,
  RotateCcw,
} from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

export default function DashboardPage() {
  const router = useRouter();
  const { user, tenant } = useAuthStore();
  const { origin, destination, setOrigin, setDestination, swapLocations } = useRouteStore();
  const { incidents } = useTrafficStore();

  const [originInput, setOriginInput] = useState(origin?.address || 'Financial District, NYC');
  const [destInput, setDestInput] = useState(destination?.address || 'Midtown West Transit Hub, NY');

  const handleLaunchRoute = (e: React.FormEvent) => {
    e.preventDefault();
    setOrigin({ lat: 40.7128, lng: -74.006, address: originInput });
    setDestination({ lat: 40.7580, lng: -73.998, address: destInput });
    toast.success('Route parameters initialized. Redirecting to Route Planner...');
    router.push(ROUTES.ROUTE_PLANNER);
  };

  return (
    <AppShell>
      <div className="space-y-8">
        {/* Welcome Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-border/40 pb-5">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Badge variant="success" className="text-[11px] gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5" /> Tenant Workspace
              </Badge>
              <span className="text-xs text-muted-foreground font-mono">{tenant?.name || 'NYC Transit'}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Welcome back, {user?.firstName || 'Alex'} 👋
            </h1>
            <p className="text-sm text-muted-foreground">
              Here is your multi-tenant bike transit telemetry and real-time network status.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Link href={ROUTES.ROUTE_PLANNER}>
              <Button className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold gap-2 shadow-md">
                <Route className="h-4 w-4" /> Open Route Planner
              </Button>
            </Link>
          </div>
        </div>

        {/* 4 STATS CARDS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <Card className="border-border/60 shadow-xs">
            <CardContent className="p-5 flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block">
                  Active Fleet Riders
                </span>
                <span className="text-3xl font-extrabold text-foreground">{tenant?.activeRidersCount || 142}</span>
                <span className="text-[11px] text-emerald-500 font-medium block flex items-center gap-1">
                  <TrendingUp className="h-3 w-3" /> +12% from yesterday
                </span>
              </div>
              <div className="h-12 w-12 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
                <Bike className="h-6 w-6" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/60 shadow-xs">
            <CardContent className="p-5 flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block">
                  Routes Calculated
                </span>
                <span className="text-3xl font-extrabold text-foreground">8,490</span>
                <span className="text-[11px] text-cyan-500 font-medium block">Average 8.4 km / trip</span>
              </div>
              <div className="h-12 w-12 rounded-xl bg-cyan-500/10 text-cyan-500 flex items-center justify-center">
                <Route className="h-6 w-6" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/60 shadow-xs">
            <CardContent className="p-5 flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block">
                  Active Incidents
                </span>
                <span className="text-3xl font-extrabold text-amber-500">{incidents.length}</span>
                <span className="text-[11px] text-muted-foreground block">Realtime Socket Stream</span>
              </div>
              <div className="h-12 w-12 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center">
                <AlertTriangle className="h-6 w-6" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/60 shadow-xs">
            <CardContent className="p-5 flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block">
                  Routing Latency
                </span>
                <span className="text-3xl font-extrabold text-foreground">&lt; 18ms</span>
                <span className="text-[11px] text-emerald-500 font-medium block">API Gateway Optimized</span>
              </div>
              <div className="h-12 w-12 rounded-xl bg-purple-500/10 text-purple-500 flex items-center justify-center">
                <Zap className="h-6 w-6" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* QUICK ROUTE LAUNCHER WIDGET & TENANT QUOTA */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Quick Route Launcher (2 Cols) */}
          <Card className="lg:col-span-2 border-border/60 shadow-sm bg-card">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Navigation className="h-5 w-5 text-emerald-500" />
                  <CardTitle className="text-lg font-bold">Quick Route Dispatcher</CardTitle>
                </div>
                <Badge variant="outline" className="text-[10px] text-emerald-500">
                  Cycling Engine Ready
                </Badge>
              </div>
              <CardDescription className="text-xs">
                Calculate green-path bike routes and safety scores in real time.
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-4">
              <form onSubmit={handleLaunchRoute} className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 relative">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-muted-foreground flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-emerald-500" /> Origin Location
                    </label>
                    <Input
                      value={originInput}
                      onChange={(e) => setOriginInput(e.target.value)}
                      placeholder="e.g. Financial District, NYC"
                      className="bg-background"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-muted-foreground flex items-center gap-1">
                      <Navigation className="h-3.5 w-3.5 text-cyan-500" /> Destination
                    </label>
                    <Input
                      value={destInput}
                      onChange={(e) => setDestInput(e.target.value)}
                      placeholder="e.g. Midtown West Transit Hub"
                      className="bg-background"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <Button type="button" variant="ghost" size="sm" onClick={swapLocations} className="text-xs text-muted-foreground gap-1.5">
                    <RotateCcw className="h-3.5 w-3.5" /> Swap Locations
                  </Button>

                  <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs h-9 px-6 rounded-xl gap-2">
                    Calculate Optimal Path <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          {/* Tenant Quota & Status Summary (1 Col) */}
          <Card className="border-border/60 shadow-sm bg-card flex flex-col justify-between">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <Building2 className="h-5 w-5 text-cyan-500" />
                <CardTitle className="text-base font-bold">Tenant Quota Usage</CardTitle>
              </div>
              <CardDescription className="text-xs">
                API Gateway consumption for {tenant?.name || 'NYC Transit'}.
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span>API Calls Used</span>
                  <span className="text-emerald-500">384,910 / 1,000,000</span>
                </div>
                <Progress value={38.5} className="h-2.5 bg-muted" />
              </div>

              <div className="p-3 rounded-xl bg-muted/40 border border-border/40 space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Tenant Plan:</span>
                  <span className="font-bold text-foreground uppercase">{tenant?.plan || 'ENTERPRISE'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Primary City:</span>
                  <span className="font-medium text-foreground">{tenant?.primaryCity || 'New York City'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Realtime Socket:</span>
                  <span className="font-semibold text-emerald-500">Enabled</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* SAVED ROUTES & RECENT HISTORY */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Saved Favorite Routes (1 Col) */}
          <Card className="border-border/60 shadow-sm bg-card">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <Bookmark className="h-5 w-5 text-emerald-500" />
                <CardTitle className="text-base font-bold">Saved Favorite Routes</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {MOCK_SAVED_ROUTES.map((route) => (
                <div
                  key={route.id}
                  className="p-3 rounded-xl border border-border/50 bg-muted/30 hover:bg-muted/60 transition-colors space-y-1.5 cursor-pointer"
                  onClick={() => router.push(ROUTES.ROUTE_PLANNER)}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-xs text-foreground truncate">{route.title}</span>
                    <Badge variant="success" className="text-[10px]">
                      {route.distanceKm} km
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                    <span>{route.originName} → {route.destinationName}</span>
                    <span>{route.durationMinutes} min</span>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Recent Navigation History Table (2 Cols) */}
          <Card className="lg:col-span-2 border-border/60 shadow-sm bg-card">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Clock className="h-5 w-5 text-cyan-500" />
                  <CardTitle className="text-base font-bold">Recent Navigation History</CardTitle>
                </div>
                <Link href={ROUTES.ROUTE_PLANNER} className="text-xs text-emerald-500 font-semibold hover:underline">
                  View All Routes →
                </Link>
              </div>
            </CardHeader>

            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Route Corridor</TableHead>
                    <TableHead>Preference</TableHead>
                    <TableHead>Distance</TableHead>
                    <TableHead>Duration</TableHead>
                    <TableHead>Safety Index</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {MOCK_ROUTES.map((rt) => (
                    <TableRow key={rt.id} className="cursor-pointer" onClick={() => router.push(ROUTES.ROUTE_PLANNER)}>
                      <TableCell className="font-semibold text-xs">{rt.name}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-[10px] uppercase">
                          {rt.preferenceType.replace('_', ' ')}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs">{rt.distanceKm} km</TableCell>
                      <TableCell className="text-xs font-semibold text-emerald-500">{rt.durationMinutes} min</TableCell>
                      <TableCell>
                        <Badge variant="success" className="text-[10px]">
                          {rt.safetyScore}% Safety
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
