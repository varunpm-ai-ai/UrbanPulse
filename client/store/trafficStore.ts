import { create } from 'zustand';
import { TrafficIncident, TrafficSummary } from '@/types/traffic';
import { MOCK_TRAFFIC_INCIDENTS, MOCK_TRAFFIC_SUMMARY } from '@/constants/mock-data';

interface TrafficState {
  incidents: TrafficIncident[];
  summary: TrafficSummary | null;
  selectedIncident: TrafficIncident | null;
  filterSeverity: 'all' | 'low' | 'moderate' | 'heavy' | 'severe';
  filterType: 'all' | 'congestion' | 'closure' | 'accident' | 'construction' | 'hazard';
  isLiveUpdating: boolean;

  // Actions
  setIncidents: (incidents: TrafficIncident[]) => void;
  addIncident: (incident: TrafficIncident) => void;
  removeIncident: (incidentId: string) => void;
  setSelectedIncident: (incident: TrafficIncident | null) => void;
  setFilterSeverity: (severity: 'all' | 'low' | 'moderate' | 'heavy' | 'severe') => void;
  setFilterType: (type: 'all' | 'congestion' | 'closure' | 'accident' | 'construction' | 'hazard') => void;
  toggleLiveUpdating: () => void;
  loadMockTraffic: () => void;
}

export const useTrafficStore = create<TrafficState>((set) => ({
  incidents: MOCK_TRAFFIC_INCIDENTS,
  summary: MOCK_TRAFFIC_SUMMARY,
  selectedIncident: null,
  filterSeverity: 'all',
  filterType: 'all',
  isLiveUpdating: true,

  setIncidents: (incidents) => set({ incidents }),
  
  addIncident: (incident) =>
    set((state) => ({
      incidents: [incident, ...state.incidents.filter((i) => i.id !== incident.id)],
    })),

  removeIncident: (incidentId) =>
    set((state) => ({
      incidents: state.incidents.filter((i) => i.id !== incidentId),
    })),

  setSelectedIncident: (selectedIncident) => set({ selectedIncident }),
  setFilterSeverity: (filterSeverity) => set({ filterSeverity }),
  setFilterType: (filterType) => set({ filterType }),
  toggleLiveUpdating: () => set((state) => ({ isLiveUpdating: !state.isLiveUpdating })),

  loadMockTraffic: () => set({ incidents: MOCK_TRAFFIC_INCIDENTS, summary: MOCK_TRAFFIC_SUMMARY }),
}));
