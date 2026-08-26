import { create } from 'zustand';
import { GeoLocation } from '@/types/map';
import { RouteOption, RoutePreference } from '@/types/route';
import { MOCK_ROUTES } from '@/constants/mock-data';

interface RouteState {
  origin: GeoLocation | null;
  destination: GeoLocation | null;
  preference: RoutePreference;
  routes: RouteOption[];
  selectedRoute: RouteOption | null;
  isCalculating: boolean;
  savedRoutes: RouteOption[];

  // Actions
  setOrigin: (origin: GeoLocation | null) => void;
  setDestination: (destination: GeoLocation | null) => void;
  swapLocations: () => void;
  setPreference: (pref: RoutePreference) => void;
  setRoutes: (routes: RouteOption[]) => void;
  setSelectedRoute: (route: RouteOption | null) => void;
  setIsCalculating: (calculating: boolean) => void;
  loadMockRoutes: () => void;
}

export const useRouteStore = create<RouteState>((set, get) => ({
  origin: { lat: 13.0358, lng: 77.5970, address: 'Hebbal, Bangalore, Karnataka, India' },
  destination: { lat: 12.9716, lng: 77.5946, address: 'MG Road, Bangalore, Karnataka, India' },
  preference: 'bike_friendly',
  routes: MOCK_ROUTES,
  selectedRoute: MOCK_ROUTES[0],
  isCalculating: false,
  savedRoutes: [],

  setOrigin: (origin) => set({ origin }),
  setDestination: (destination) => set({ destination }),
  
  swapLocations: () => {
    const { origin, destination } = get();
    set({ origin: destination, destination: origin });
  },

  setPreference: (preference) => set({ preference }),
  setRoutes: (routes) => set({ routes, selectedRoute: routes[0] || null }),
  setSelectedRoute: (selectedRoute) => set({ selectedRoute }),
  setIsCalculating: (isCalculating) => set({ isCalculating }),

  loadMockRoutes: () => {
    set({
      routes: MOCK_ROUTES,
      selectedRoute: MOCK_ROUTES[0],
      isCalculating: false,
    });
  },
}));
