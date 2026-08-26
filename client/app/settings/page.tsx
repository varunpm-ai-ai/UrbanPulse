'use client';

import { AppShell } from '@/layouts/AppShell';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select } from '@/components/ui/select';
import { useTheme } from 'next-themes';
import { RoutePreference } from '@/types/route';
import { MapTileStyle } from '@/types/map';
import { Settings, Sliders, Map, Volume2, Sun, Moon, Save } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();

  const [preferredRouteType, setPreferredRouteType] = useState<RoutePreference>('bike_friendly');
  const [avoidHighways, setAvoidHighways] = useState(true);
  const [avoidHills, setAvoidHills] = useState(false);
  const [voiceNav, setVoiceNav] = useState(true);
  const [mapStyle, setMapStyle] = useState<MapTileStyle>('dark');
  const [speedUnit, setSpeedUnit] = useState<'kmh' | 'mph'>('kmh');

  const handleSaveSettings = () => {
    toast.success('App preferences and map settings saved!');
  };

  return (
    <AppShell>
      <div className="space-y-6 max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-border/40 pb-5">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">App Settings & Preferences</h1>
            <p className="text-sm text-muted-foreground">
              Configure default bike routing parameters, map styles, and audio guidance.
            </p>
          </div>

          <Button onClick={handleSaveSettings} className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs h-10 px-6 rounded-xl gap-2 shadow-md">
            <Save className="h-4 w-4" /> Save Preferences
          </Button>
        </div>

        {/* SECTION 1: ROUTING PREFERENCES */}
        <Card className="border-border/60 shadow-md">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Sliders className="h-5 w-5 text-emerald-500" />
              <CardTitle className="text-lg font-bold">Default Routing Parameters</CardTitle>
            </div>
            <CardDescription className="text-xs">
              Set default routing choices for the urban bike routing engine.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 pt-2">
            <div className="space-y-1.5 max-w-sm">
              <Label>Default Route Strategy</Label>
              <Select
                options={[
                  { label: 'Bike Friendly (Protected Lanes)', value: 'bike_friendly' },
                  { label: 'Fastest Direct Commute', value: 'fastest' },
                  { label: 'Balanced Commute', value: 'balanced' },
                  { label: 'Scenic Waterfront Paths', value: 'scenic' },
                ]}
                value={preferredRouteType}
                onChange={(e) => setPreferredRouteType(e.target.value as any)}
              />
            </div>

            <div className="pt-2 space-y-4 border-t border-border/40">
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-semibold text-sm block">Avoid Busy Highways & Arterials</span>
                  <span className="text-xs text-muted-foreground">Prioritize low-speed residential & protected lanes.</span>
                </div>
                <Switch checked={avoidHighways} onCheckedChange={setAvoidHighways} />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <span className="font-semibold text-sm block">Avoid Steep Hill Gradients</span>
                  <span className="text-xs text-muted-foreground">Avoid climbs over 6% grade when calculating path.</span>
                </div>
                <Switch checked={avoidHills} onCheckedChange={setAvoidHills} />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* SECTION 2: MAP & UI DISPLAY */}
        <Card className="border-border/60 shadow-md">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Map className="h-5 w-5 text-cyan-500" />
              <CardTitle className="text-lg font-bold">Map & Display Preferences</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4 pt-2">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <Label>Application Theme</Label>
                <Select
                  options={[
                    { label: 'Dark Mode', value: 'dark' },
                    { label: 'Light Mode', value: 'light' },
                    { label: 'System Default', value: 'system' },
                  ]}
                  value={theme}
                  onChange={(e) => setTheme(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label>Default Map Style</Label>
                <Select
                  options={[
                    { label: 'Carto Dark Vector', value: 'dark' },
                    { label: 'OpenStreetMap Light', value: 'light' },
                    { label: 'Satellite Imagery', value: 'satellite' },
                    { label: 'Outdoors Topographic', value: 'outdoors' },
                  ]}
                  value={mapStyle}
                  onChange={(e) => setMapStyle(e.target.value as any)}
                />
              </div>

              <div className="space-y-1.5">
                <Label>Speedometer Units</Label>
                <Select
                  options={[
                    { label: 'Kilometers per hour (km/h)', value: 'kmh' },
                    { label: 'Miles per hour (mph)', value: 'mph' },
                  ]}
                  value={speedUnit}
                  onChange={(e) => setSpeedUnit(e.target.value as any)}
                />
              </div>
            </div>

            <div className="pt-2 flex items-center justify-between border-t border-border/40">
              <div>
                <span className="font-semibold text-sm block">Voice Turn-by-Turn Audio</span>
                <span className="text-xs text-muted-foreground">Announce upcoming turns over device speakers.</span>
              </div>
              <Switch checked={voiceNav} onCheckedChange={setVoiceNav} />
            </div>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
