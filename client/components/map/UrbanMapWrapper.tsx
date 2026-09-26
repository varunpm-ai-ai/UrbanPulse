'use client';

import dynamic from 'next/dynamic';
import { Skeleton } from '@/components/ui/skeleton';
import { GeoLocation } from '@/types/map';
import { RouteOption } from '@/types/route';
import { TrafficIncident } from '@/types/traffic';

const UrbanMapLazy = dynamic(() => import('./UrbanMap'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full min-h-[350px] rounded-xl overflow-hidden bg-slate-900 border border-border flex items-center justify-center p-6 text-slate-400">
      <div className="flex flex-col items-center space-y-3">
        <div className="h-8 w-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
        <span className="text-xs font-mono">Initializing Leaflet Geospatial Map Engine...</span>
      </div>
    </div>
  ),
});

interface UrbanMapWrapperProps {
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

export function UrbanMapWrapper(props: UrbanMapWrapperProps) {
  return <UrbanMapLazy {...props} />;
}
