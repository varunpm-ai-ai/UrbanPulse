'use client';

import { Button } from '@/components/ui/button';
import { MapTileStyle } from '@/types/map';
import { Navigation, AlertTriangle, Plus, Minus, Satellite, Sun, Moon, MapPin, Building2 } from 'lucide-react';
import { useState } from 'react';

export interface CityOption {
  name: string;
  lat: number;
  lng: number;
}

export const CITIES: CityOption[] = [
  { name: 'Bangalore, India', lat: 12.9716, lng: 77.5946 },
  { name: 'Mumbai, India', lat: 19.0760, lng: 72.8777 },
  { name: 'Delhi, India', lat: 28.6139, lng: 77.2090 },
  { name: 'San Francisco, USA', lat: 37.7749, lng: -122.4194 },
  { name: 'London, UK', lat: 51.5074, lng: -0.1278 },
  { name: 'Tokyo, Japan', lat: 35.6762, lng: 139.6503 },
  { name: 'Paris, France', lat: 48.8566, lng: 2.3522 },
  { name: 'New York City, USA', lat: 40.7128, lng: -74.0060 },
];

interface MapToolbarProps {
  mapStyle: MapTileStyle;
  onStyleChange: (style: MapTileStyle) => void;
  showTrafficOverlay: boolean;
  onToggleTraffic: () => void;
  onCurrentLocation: () => void;
  onSelectCity?: (city: CityOption) => void;
  onZoomIn?: () => void;
  onZoomOut?: () => void;
}

export function MapToolbar({
  mapStyle,
  onStyleChange,
  showTrafficOverlay,
  onToggleTraffic,
  onCurrentLocation,
  onSelectCity,
  onZoomIn,
  onZoomOut,
}: MapToolbarProps) {
  const [selectedCityName, setSelectedCityName] = useState('Bangalore, India');
  const [showCityMenu, setShowCityMenu] = useState(false);

  const handleCitySelect = (city: CityOption) => {
    setSelectedCityName(city.name);
    setShowCityMenu(false);
    onSelectCity?.(city);
  };

  return (
    <div className="absolute top-4 right-4 z-[400] flex flex-col gap-2">
      {/* City Selector Dropdown */}
      <div className="relative">
        <Button
          variant="outline"
          size="sm"
          className="bg-card/90 backdrop-blur-md border-border/60 shadow-lg text-xs font-semibold rounded-xl gap-1.5 h-9 text-emerald-400 border-emerald-500/30 hover:border-emerald-500"
          onClick={() => setShowCityMenu(!showCityMenu)}
        >
          <Building2 className="h-3.5 w-3.5" />
          <span className="truncate max-w-[130px]">{selectedCityName}</span>
        </Button>

        {showCityMenu && (
          <div className="absolute top-full right-0 mt-1.5 w-48 bg-card/95 backdrop-blur-xl border border-border/80 rounded-xl p-1 shadow-2xl z-[500] space-y-0.5 text-xs">
            <div className="px-2 py-1 text-[10px] font-bold text-muted-foreground uppercase tracking-wider border-b border-border/40">
              Select City Network
            </div>
            <div className="max-h-48 overflow-y-auto space-y-0.5">
              {CITIES.map((city) => (
                <button
                  key={city.name}
                  onClick={() => handleCitySelect(city)}
                  className={`w-full text-left px-2.5 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 ${
                    selectedCityName === city.name
                      ? 'bg-emerald-500/15 text-emerald-400 font-bold'
                      : 'hover:bg-muted text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <MapPin className="h-3 w-3 shrink-0 text-emerald-500" />
                  <span className="truncate">{city.name}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Tile Style Selector group */}
      <div className="bg-card/90 backdrop-blur-md border border-border/60 rounded-xl p-1 shadow-lg flex flex-col gap-1">
        <Button
          variant={mapStyle === 'dark' ? 'default' : 'ghost'}
          size="icon"
          className="h-8 w-8 rounded-lg text-xs"
          onClick={() => onStyleChange('dark')}
          title="Dark Map Style"
        >
          <Moon className="h-4 w-4" />
        </Button>
        <Button
          variant={mapStyle === 'light' ? 'default' : 'ghost'}
          size="icon"
          className="h-8 w-8 rounded-lg text-xs"
          onClick={() => onStyleChange('light')}
          title="Light Map Style"
        >
          <Sun className="h-4 w-4" />
        </Button>
        <Button
          variant={mapStyle === 'satellite' ? 'default' : 'ghost'}
          size="icon"
          className="h-8 w-8 rounded-lg text-xs"
          onClick={() => onStyleChange('satellite')}
          title="Satellite Map Style"
        >
          <Satellite className="h-4 w-4" />
        </Button>
      </div>

      {/* Traffic Layer & GPS location triggers */}
      <div className="bg-card/90 backdrop-blur-md border border-border/60 rounded-xl p-1 shadow-lg flex flex-col gap-1">
        <Button
          variant={showTrafficOverlay ? 'default' : 'ghost'}
          size="icon"
          className={`h-8 w-8 rounded-lg ${showTrafficOverlay ? 'bg-amber-500 hover:bg-amber-600 text-white' : ''}`}
          onClick={onToggleTraffic}
          title="Toggle Traffic Incidents Overlay"
        >
          <AlertTriangle className="h-4 w-4" />
        </Button>

        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 rounded-lg text-emerald-500 hover:bg-emerald-500/10"
          onClick={onCurrentLocation}
          title="Zoom to Current Location"
        >
          <Navigation className="h-4 w-4" />
        </Button>
      </div>

      {/* Zoom Controls */}
      {onZoomIn && onZoomOut && (
        <div className="bg-card/90 backdrop-blur-md border border-border/60 rounded-xl p-1 shadow-lg flex flex-col gap-1">
          <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg" onClick={onZoomIn} title="Zoom In">
            <Plus className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg" onClick={onZoomOut} title="Zoom Out">
            <Minus className="h-4 w-4" />
          </Button>
        </div>
      )}
    </div>
  );
}
