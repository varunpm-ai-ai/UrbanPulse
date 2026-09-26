'use client';

import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Polyline, Marker, Popup, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { GeoLocation, MapTileStyle } from '@/types/map';
import { RouteOption } from '@/types/route';
import { TrafficIncident } from '@/types/traffic';
import { APP_CONFIG } from '@/constants/config';
import { MapToolbar, CityOption } from './MapToolbar';

interface UrbanMapProps {
  origin: GeoLocation | null;
  destination: GeoLocation | null;
  routes?: RouteOption[];
  selectedRoute?: RouteOption | null;
  incidents?: TrafficIncident[];
  onSelectRoute?: (route: RouteOption) => void;
  onMapClick?: (lat: number, lng: number) => void;
  center?: [number, number];
  zoom?: number;
  interactive?: boolean;
}

// Controller component to dynamically pan/zoom map when center/bounds changes
function MapViewController({ center, zoom, bounds }: { center: [number, number]; zoom: number; bounds?: L.LatLngBoundsExpression }) {
  const map = useMap();
  const centerLat = center[0];
  const centerLng = center[1];
  const boundsKey = bounds ? JSON.stringify(bounds) : '';

  useEffect(() => {
    if (bounds) {
      map.fitBounds(bounds, { padding: [40, 40] });
    } else {
      map.setView([centerLat, centerLng], zoom);
    }
  }, [map, centerLat, centerLng, zoom, boundsKey]);

  return null;
}

// Map Click Handler Component
function MapClickHandler({ onMapClick }: { onMapClick?: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      if (onMapClick) {
        onMapClick(e.latlng.lat, e.latlng.lng);
      }
    },
  });
  return null;
}

// Create custom SVG Leaflet div icons
const createCustomIcon = (color: string, symbol: string) => {
  return L.divIcon({
    className: 'custom-leaflet-marker',
    html: `
      <div style="
        background-color: ${color};
        width: 32px;
        height: 32px;
        border-radius: 50%;
        border: 2px solid white;
        box-shadow: 0 4px 10px rgba(0,0,0,0.3);
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-weight: bold;
        font-size: 12px;
      ">
        ${symbol}
      </div>
    `,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
  });
};

const startIcon = createCustomIcon('#10b981', 'A'); // Green Start
const destIcon = createCustomIcon('#06b6d4', 'B'); // Cyan Destination
const incidentIcon = createCustomIcon('#f59e0b', '!'); // Amber Warning

export default function UrbanMap({
  origin,
  destination,
  routes = [],
  selectedRoute,
  incidents = [],
  onSelectRoute,
  onMapClick,
  center = [12.9716, 77.5946],
  zoom = 13,
  interactive = true,
}: UrbanMapProps) {
  const [mapStyle, setMapStyle] = useState<MapTileStyle>('dark');
  const [showTrafficOverlay, setShowTrafficOverlay] = useState(true);
  const [mapCenter, setMapCenter] = useState<[number, number]>(center);
  const [currentZoom, setCurrentZoom] = useState(zoom);

  useEffect(() => {
    setMapCenter((prev) => {
      if (prev[0] === center[0] && prev[1] === center[1]) return prev;
      return center;
    });
  }, [center[0], center[1]]);

  const tileUrl = APP_CONFIG.mapTileUrls[mapStyle] || APP_CONFIG.mapTileUrls.dark;

  // Compute bounding box if polyline exists
  let polylineBounds: L.LatLngBoundsExpression | undefined = undefined;
  if (selectedRoute && selectedRoute.polyline.length > 0) {
    polylineBounds = L.latLngBounds(selectedRoute.polyline);
  }

  const handleCitySelect = (city: CityOption) => {
    setMapCenter([city.lat, city.lng]);
    setCurrentZoom(13);
  };

  const handleCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((pos) => {
        const { latitude, longitude } = pos.coords;
        setMapCenter([latitude, longitude]);
        setCurrentZoom(15);
      });
    }
  };

  return (
    <div className="relative w-full h-full min-h-[350px] rounded-xl overflow-hidden border border-border/50 shadow-inner bg-slate-950">
      <MapContainer
        center={mapCenter}
        zoom={currentZoom}
        zoomControl={false}
        className="w-full h-full z-0 cursor-crosshair"
        style={{ height: '100%', width: '100%' }}
      >
        <TileLayer
          key={mapStyle}
          attribution={APP_CONFIG.mapAttribution}
          url={tileUrl}
        />

        <MapViewController center={mapCenter} zoom={currentZoom} bounds={polylineBounds} />
        <MapClickHandler onMapClick={onMapClick} />

        {/* Start Origin Marker */}
        {origin && (
          <Marker position={[origin.lat, origin.lng]} icon={startIcon}>
            <Popup>
              <div className="text-xs p-1">
                <span className="font-bold text-emerald-600 block">Start Origin (Point A)</span>
                <span>{origin.address || 'Selected Start Location'}</span>
              </div>
            </Popup>
          </Marker>
        )}

        {/* Destination Marker */}
        {destination && (
          <Marker position={[destination.lat, destination.lng]} icon={destIcon}>
            <Popup>
              <div className="text-xs p-1">
                <span className="font-bold text-cyan-600 block">Destination (Point B)</span>
                <span>{destination.address || 'Selected Destination'}</span>
              </div>
            </Popup>
          </Marker>
        )}

        {/* Render Alternative Routes */}
        {routes
          .filter((rt) => rt.id !== selectedRoute?.id)
          .map((rt) => (
            <Polyline
              key={rt.id}
              positions={rt.polyline}
              pathOptions={{
                color: '#64748b',
                weight: 4,
                opacity: 0.6,
                dashArray: '8, 8',
              }}
              eventHandlers={{
                click: () => onSelectRoute?.(rt),
              }}
            />
          ))}

        {/* Render Selected Primary Route Polyline (Along Roads) */}
        {selectedRoute && (
          <Polyline
            positions={selectedRoute.polyline}
            pathOptions={{
              color: '#10b981',
              weight: 6,
              opacity: 0.9,
              lineCap: 'round',
              lineJoin: 'round',
            }}
          />
        )}

        {/* Render Traffic Incident Markers */}
        {showTrafficOverlay &&
          incidents.map((inc) => (
            <Marker key={inc.id} position={[inc.location.lat, inc.location.lng]} icon={incidentIcon}>
              <Popup>
                <div className="text-xs p-1 max-w-xs space-y-1">
                  <span className="font-bold text-amber-600 block">{inc.title}</span>
                  <span className="text-slate-600 block">{inc.description}</span>
                  <span className="text-[10px] font-mono text-slate-500">Delay: +{inc.delayMinutes} min</span>
                </div>
              </Popup>
            </Marker>
          ))}
      </MapContainer>

      {/* Floating Toolbar Controls */}
      {interactive && (
        <MapToolbar
          mapStyle={mapStyle}
          onStyleChange={setMapStyle}
          showTrafficOverlay={showTrafficOverlay}
          onToggleTraffic={() => setShowTrafficOverlay(!showTrafficOverlay)}
          onCurrentLocation={handleCurrentLocation}
          onSelectCity={handleCitySelect}
        />
      )}
    </div>
  );
}
