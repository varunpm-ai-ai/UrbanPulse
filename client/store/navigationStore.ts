import { create } from 'zustand';
import { RouteOption, TurnInstruction } from '@/types/route';
import { GeoLocation } from '@/types/map';

interface NavigationState {
  isActive: boolean;
  isPaused: boolean;
  currentRoute: RouteOption | null;
  currentStepIndex: number;
  currentLocation: GeoLocation | null;
  speedKmh: number;
  remainingDistanceKm: number;
  remainingDurationMinutes: number;
  voiceMuted: boolean;

  // Actions
  startNavigation: (route: RouteOption) => void;
  stopNavigation: () => void;
  togglePause: () => void;
  updateLocation: (loc: GeoLocation, speed: number) => void;
  nextStep: () => void;
  previousStep: () => void;
  toggleVoice: () => void;
}

export const useNavigationStore = create<NavigationState>((set, get) => ({
  isActive: false,
  isPaused: false,
  currentRoute: null,
  currentStepIndex: 0,
  currentLocation: null,
  speedKmh: 18.5,
  remainingDistanceKm: 0,
  remainingDurationMinutes: 0,
  voiceMuted: false,

  startNavigation: (route) => {
    set({
      isActive: true,
      isPaused: false,
      currentRoute: route,
      currentStepIndex: 0,
      currentLocation: route.instructions[0]?.location || null,
      remainingDistanceKm: route.distanceKm,
      remainingDurationMinutes: route.durationMinutes,
      speedKmh: 19.2,
    });
  },

  stopNavigation: () => {
    set({
      isActive: false,
      isPaused: false,
      currentRoute: null,
      currentStepIndex: 0,
      currentLocation: null,
    });
  },

  togglePause: () => set((state) => ({ isPaused: !state.isPaused })),

  updateLocation: (loc, speed) => set({ currentLocation: loc, speedKmh: speed }),

  nextStep: () => {
    const { currentRoute, currentStepIndex } = get();
    if (currentRoute && currentStepIndex < currentRoute.instructions.length - 1) {
      set({ currentStepIndex: currentStepIndex + 1 });
    }
  },

  previousStep: () => {
    const { currentStepIndex } = get();
    if (currentStepIndex > 0) {
      set({ currentStepIndex: currentStepIndex - 1 });
    }
  },

  toggleVoice: () => set((state) => ({ voiceMuted: !state.voiceMuted })),
}));
