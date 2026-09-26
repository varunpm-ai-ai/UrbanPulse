'use client';

import { AppShell } from '@/layouts/AppShell';
import { UrbanMapWrapper } from '@/components/map/UrbanMapWrapper';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Accordion, AccordionItem } from '@/components/ui/accordion';
import { useRouteStore } from '@/store/routeStore';
import { useNavigationStore } from '@/store/navigationStore';
import { useTrafficStore } from '@/store/trafficStore';
import { mapService } from '@/services/mapService';
import { routingService } from '@/services/routingService';
import { generateSmartRoutes, generateSmartRoutesAsync } from '@/utils/routeGenerator';
import { RoutePreference } from '@/types/route';
import { GeoLocation } from '@/types/map';
import { ROUTES } from '@/constants/routes';
import {
  Route,
  Navigation,
  MapPin,
  RotateCcw,
  Bookmark,
  Navigation2,
  ArrowRight,
  MousePointerClick,
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

export default function RoutePlannerPage() {
  const router = useRouter();
  const {
    origin,
    destination,
    preference,
    routes,
    selectedRoute,
    setOrigin,
    setDestination,
    swapLocations,
    setPreference,
    setSelectedRoute,
    setRoutes,
  } = useRouteStore();

  const { startNavigation } = useNavigationStore();
  const { incidents } = useTrafficStore();

  const [originText, setOriginText] = useState(origin?.address || 'Hebbal, Bangalore, Karnataka, India');
  const [destText, setDestText] = useState(destination?.address || 'MG Road, Bangalore, Karnataka, India');
  const [originSuggestions, setOriginSuggestions] = useState<GeoLocation[]>([]);
  const [destSuggestions, setDestSuggestions] = useState<GeoLocation[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    if (origin?.address) setOriginText(origin.address);
  }, [origin]);

  useEffect(() => {
    if (destination?.address) setDestText(destination.address);
  }, [destination]);

  // Preference options list
  const preferences: { label: string; value: RoutePreference; desc: string }[] = [
    { label: 'Bike Friendly', value: 'bike_friendly', desc: 'Maximized protected lanes' },
    { label: 'Fastest', value: 'fastest', desc: 'Direct commuter path' },
    { label: 'Balanced', value: 'balanced', desc: 'Optimal safety & speed' },
    { label: 'Scenic', value: 'scenic', desc: 'Parks & waterfront trails' },
  ];

  // Geocode search handlers
  const handleOriginSearch = async (text: string) => {
    setOriginText(text);
    if (text.length > 2) {
      const results = await mapService.geocodeAddress(text);
      setOriginSuggestions(results);
    } else {
      setOriginSuggestions([]);
    }
  };

  const handleDestSearch = async (text: string) => {
    setDestText(text);
    if (text.length > 2) {
      const results = await mapService.geocodeAddress(text);
      setDestSuggestions(results);
    } else {
      setDestSuggestions([]);
    }
  };

  const selectOriginSuggestion = (loc: GeoLocation) => {
    setOrigin(loc);
    setOriginText(loc.address || loc.name || 'Selected Origin');
    setOriginSuggestions([]);
  };

  const selectDestSuggestion = (loc: GeoLocation) => {
    setDestination(loc);
    setDestText(loc.address || loc.name || 'Selected Destination');
    setDestSuggestions([]);
  };

  const handleCalculateRoutes = async () => {
    setIsSearching(true);
    const toastId = toast.loading('Calculating road network route...');
    try {
      const activeOrigin = origin || { lat: 13.0950, lng: 77.5850, name: 'Allalasandra / Yelahanka New Town', address: 'Allalasandra / Yelahanka New Town, Bangalore' };
      const activeDest = destination || { lat: 13.0530, lng: 77.5750, name: 'Kodigehalli Circle', address: 'Kodigehalli Circle, Bangalore' };
      
      const { routes: smartRoutes, incidents: smartIncidents } = await generateSmartRoutesAsync(activeOrigin, activeDest, preference);
      useTrafficStore.getState().setIncidents(smartIncidents);
      setRoutes(smartRoutes);
      setSelectedRoute(smartRoutes[0]);
      toast.dismiss(toastId);
      toast.success(`Generated ${smartRoutes.length} road-snapped cycling options.`);
    } catch {
      toast.dismiss(toastId);
      toast.error('Failed to calculate route.');
    } finally {
      setIsSearching(false);
    }
  };

  // Click-on-Map to set Origin (Point A) and Destination (Point B)
  const handleMapClick = async (lat: number, lng: number) => {
    if (!origin || (origin && destination)) {
      // Set Origin (Point A)
      const geoLoc: GeoLocation = {
        lat,
        lng,
        name: `Pin A (${lat.toFixed(4)}, ${lng.toFixed(4)})`,
        address: `Start Pin (${lat.toFixed(4)}, ${lng.toFixed(4)})`,
      };
      setOrigin(geoLoc);
      setOriginText(geoLoc.address!);
      setDestination(null);
      setDestText('');
      toast.info('Start Origin (Point A) set. Click map again to set Destination.');
    } else if (origin && !destination) {
      // Set Destination (Point B) and automatically calculate road route
      const destLoc: GeoLocation = {
        lat,
        lng,
        name: `Pin B (${lat.toFixed(4)}, ${lng.toFixed(4)})`,
        address: `Destination Pin (${lat.toFixed(4)}, ${lng.toFixed(4)})`,
      };
      setDestination(destLoc);
      setDestText(destLoc.address!);

      setIsSearching(true);
      const toastId = toast.loading('Calculating road network route...');
      try {
        const { routes: smartRoutes, incidents: smartIncidents } = await generateSmartRoutesAsync(origin, destLoc, preference);
        useTrafficStore.getState().setIncidents(smartIncidents);
        setRoutes(smartRoutes);
        setSelectedRoute(smartRoutes[0]);
        toast.dismiss(toastId);
        toast.success(`Route calculated along roads! (${smartRoutes[0].distanceKm} km)`);
      } catch {
        toast.dismiss(toastId);
        toast.error('Failed to calculate route.');
      } finally {
        setIsSearching(false);
      }
    }
  };

  const handleStartNavigation = () => {
    if (!selectedRoute) return;
    startNavigation(selectedRoute);
    toast.success('Live turn-by-turn navigation started!');
    router.push(ROUTES.LIVE_NAVIGATION);
  };

  const handleSaveRoute = async () => {
    if (!selectedRoute) return;
    try {
      await routingService.saveRoute(selectedRoute.id, selectedRoute.name);
      toast.success(`Saved "${selectedRoute.name}" to favorites!`);
    } catch {
      toast.error('Unable to save route.');
    }
  };

  return (
    <AppShell>
      <div className="h-[calc(100vh-6rem)] flex flex-col lg:flex-row gap-6">
        {/* LEFT COLUMN: Route Controls & Itinerary (Sidebar) */}
        <div className="w-full lg:w-[450px] shrink-0 flex flex-col gap-4 overflow-y-auto pr-1">
          {/* Inputs Card */}
          <Card className="border-border/60 shadow-md">
            <CardHeader className="p-5 pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Route className="h-5 w-5 text-emerald-500" />
                  <CardTitle className="text-lg font-bold">Intelligent Route Planner</CardTitle>
                </div>
                <Badge variant="success" className="text-[10px]">
                  OSM Road Engine
                </Badge>
              </div>
            </CardHeader>

            <CardContent className="p-5 pt-0 space-y-4">
              {/* Click map banner */}
              <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-400 flex items-center gap-2">
                <MousePointerClick className="h-4 w-4 shrink-0" />
                <span>Tip: Click anywhere on the map to set Start (A) & End (B) points!</span>
              </div>

              {/* Origin & Destination Inputs with Autocomplete */}
              <div className="space-y-3 relative">
                {/* Origin */}
                <div className="space-y-1 relative">
                  <label className="text-xs font-semibold text-muted-foreground flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-emerald-500" /> Origin Location (Point A)
                  </label>
                  <Input
                    value={originText}
                    onChange={(e) => handleOriginSearch(e.target.value)}
                    placeholder="Search start location..."
                  />
                  {originSuggestions.length > 0 && (
                    <div className="absolute top-full left-0 right-0 z-50 mt-1 rounded-xl border bg-popover p-1 shadow-xl text-xs space-y-1 max-h-44 overflow-y-auto">
                      {originSuggestions.map((item, idx) => (
                        <div
                          key={idx}
                          onClick={() => selectOriginSuggestion(item)}
                          className="px-3 py-2 rounded-lg hover:bg-muted cursor-pointer font-medium"
                        >
                          {item.name || item.address}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Swap button */}
                <div className="flex justify-center -my-1">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={swapLocations}
                    className="h-7 w-7 rounded-full text-muted-foreground hover:text-foreground"
                    title="Swap locations"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </Button>
                </div>

                {/* Destination */}
                <div className="space-y-1 relative">
                  <label className="text-xs font-semibold text-muted-foreground flex items-center gap-1">
                    <Navigation className="h-3.5 w-3.5 text-cyan-500" /> Destination (Point B)
                  </label>
                  <Input
                    value={destText}
                    onChange={(e) => handleDestSearch(e.target.value)}
                    placeholder="Search destination..."
                  />
                  {destSuggestions.length > 0 && (
                    <div className="absolute top-full left-0 right-0 z-50 mt-1 rounded-xl border bg-popover p-1 shadow-xl text-xs space-y-1 max-h-44 overflow-y-auto">
                      {destSuggestions.map((item, idx) => (
                        <div
                          key={idx}
                          onClick={() => selectDestSuggestion(item)}
                          className="px-3 py-2 rounded-lg hover:bg-muted cursor-pointer font-medium"
                        >
                          {item.name || item.address}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Routing Preference Selector */}
              <div className="space-y-1.5 pt-1">
                <label className="text-xs font-semibold text-muted-foreground block">Routing Preference</label>
                <div className="grid grid-cols-2 gap-2">
                  {preferences.map((p) => (
                    <button
                      key={p.value}
                      type="button"
                      onClick={() => {
                        setPreference(p.value);
                        const activeOrigin = origin || { lat: 13.0950, lng: 77.5850, name: 'Allalasandra / Yelahanka New Town', address: 'Allalasandra / Yelahanka New Town, Bangalore' };
                        const activeDest = destination || { lat: 13.0530, lng: 77.5750, name: 'Kodigehalli Circle', address: 'Kodigehalli Circle, Bangalore' };
                        const { routes: smartRoutes, incidents: smartIncidents } = generateSmartRoutes(activeOrigin, activeDest, p.value);
                        useTrafficStore.getState().setIncidents(smartIncidents);
                        setRoutes(smartRoutes);
                        setSelectedRoute(smartRoutes[0]);
                      }}
                      className={`p-2.5 rounded-xl border text-left text-xs transition-all ${
                        preference === p.value
                          ? 'border-emerald-500 bg-emerald-500/10 text-emerald-500 font-bold shadow-xs'
                          : 'border-border/60 bg-muted/30 text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      <div className="font-semibold">{p.label}</div>
                      <div className="text-[10px] text-muted-foreground opacity-80">{p.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              <Button
                onClick={handleCalculateRoutes}
                disabled={isSearching}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl gap-2 h-10 mt-2"
              >
                {isSearching ? 'Calculating Road Route...' : 'Calculate Route'} <ArrowRight className="h-4 w-4" />
              </Button>
            </CardContent>
          </Card>

          {/* Route Options List & Selected Metrics */}
          {selectedRoute && (
            <Card className="border-border/60 shadow-md">
              <CardHeader className="p-5 pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base font-bold">Route Options ({routes.length})</CardTitle>
                  <Badge variant="success" className="text-[10px]">
                    {selectedRoute.safetyScore}% Safety Score
                  </Badge>
                </div>
              </CardHeader>

              <CardContent className="p-5 pt-0 space-y-4">
                {/* Route Selector Cards */}
                <div className="space-y-2">
                  {routes.map((rt) => {
                    const isSelected = rt.id === selectedRoute.id;
                    return (
                      <div
                        key={rt.id}
                        onClick={() => setSelectedRoute(rt)}
                        className={`p-3 rounded-xl border cursor-pointer transition-all ${
                          isSelected
                            ? 'border-emerald-500 bg-emerald-500/10 shadow-xs'
                            : 'border-border/50 bg-card hover:bg-muted/40'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-bold text-xs text-foreground truncate">{rt.name}</span>
                          <span className="text-xs font-extrabold text-emerald-500">{rt.durationMinutes} min</span>
                        </div>
                        <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                          <span>{rt.distanceKm} km</span>
                          <span>{rt.bikeLanePercentage}% Bike Lane</span>
                          <span>+{rt.trafficDelayMinutes}m delay</span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Selected Route Detailed Metrics Summary */}
                <div className="grid grid-cols-3 gap-2 pt-2 text-center">
                  <div className="p-2.5 rounded-xl bg-muted/40 border border-border/40">
                    <span className="text-[10px] text-muted-foreground block">Distance</span>
                    <span className="text-sm font-bold">{selectedRoute.distanceKm} km</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-muted/40 border border-border/40">
                    <span className="text-[10px] text-muted-foreground block">ETA</span>
                    <span className="text-sm font-bold text-emerald-500">{selectedRoute.durationMinutes} min</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-muted/40 border border-border/40">
                    <span className="text-[10px] text-muted-foreground block">Elevation</span>
                    <span className="text-sm font-bold">{selectedRoute.elevationGainMeters} m</span>
                  </div>
                </div>

                {/* Turn-by-Turn Accordion */}
                <Accordion className="pt-2">
                  <AccordionItem title={`Turn-by-Turn Instructions (${selectedRoute.instructions.length} steps)`}>
                    <div className="space-y-2 pt-2 max-h-60 overflow-y-auto pr-1">
                      {selectedRoute.instructions.map((step) => (
                        <div key={step.id} className="flex items-start gap-2 text-xs border-b border-border/40 pb-2">
                          <span className="h-5 w-5 rounded-full bg-emerald-500/10 text-emerald-500 font-bold text-[10px] flex items-center justify-center shrink-0">
                            {step.stepNumber}
                          </span>
                          <div>
                            <span className="font-semibold text-foreground block">{step.instruction}</span>
                            <span className="text-[10px] text-muted-foreground">
                              {step.distanceMeters}m · {step.streetName}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </AccordionItem>
                </Accordion>

                {/* Action Buttons */}
                <div className="flex gap-2 pt-2">
                  <Button
                    onClick={handleStartNavigation}
                    className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs h-10 rounded-xl gap-2"
                  >
                    <Navigation2 className="h-4 w-4" /> Start Navigation
                  </Button>
                  <Button
                    variant="outline"
                    onClick={handleSaveRoute}
                    className="h-10 px-3 rounded-xl"
                    title="Save to Favorites"
                  >
                    <Bookmark className="h-4 w-4 text-emerald-500" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* RIGHT COLUMN: Full Interactive Leaflet Map */}
        <div className="flex-1 h-full min-h-[400px]">
          <UrbanMapWrapper
            origin={origin}
            destination={destination}
            routes={routes}
            selectedRoute={selectedRoute}
            incidents={incidents}
            onSelectRoute={setSelectedRoute}
            onMapClick={handleMapClick}
            interactive={true}
          />
        </div>
      </div>
    </AppShell>
  );
}
