import { create } from 'zustand'
import type { Incident, FilterState, Stats } from '../types'

interface IncidentStore {
  incidents: Incident[]
  selectedIncident: Incident | null
  filter: FilterState
  isConnected: boolean
  lastUpdated: Date | null
  stats: Stats | null
  alertIncident: Incident | null

  setIncidents: (incidents: Incident[]) => void
  addIncident: (incident: Incident) => void
  updateIncident: (incident: Incident) => void
  setSelectedIncident: (incident: Incident | null) => void
  setFilter: (filter: Partial<FilterState>) => void
  setConnected: (connected: boolean) => void
  setStats: (stats: Stats) => void
  setAlertIncident: (incident: Incident | null) => void
  getFilteredIncidents: () => Incident[]
}

const DEFAULT_FILTER: FilterState = {
  regions: [],
  eventTypes: [],
  minConfidence: 0,
  dateRange: null,
  searchQuery: '',
}

export const useIncidentStore = create<IncidentStore>((set, get) => ({
  incidents: [],
  selectedIncident: null,
  filter: DEFAULT_FILTER,
  isConnected: false,
  lastUpdated: null,
  stats: null,
  alertIncident: null,

  setIncidents: (incidents) =>
    set({ incidents, lastUpdated: new Date() }),

  addIncident: (incident) =>
    set((state) => ({
      incidents: [incident, ...state.incidents].slice(0, 500),
      lastUpdated: new Date(),
    })),

  updateIncident: (incident) =>
    set((state) => ({
      incidents: state.incidents.map((i) =>
        i.id === incident.id ? incident : i
      ),
      selectedIncident:
        state.selectedIncident?.id === incident.id
          ? incident
          : state.selectedIncident,
    })),

  setSelectedIncident: (incident) =>
    set({ selectedIncident: incident }),

  setFilter: (partial) =>
    set((state) => ({ filter: { ...state.filter, ...partial } })),

  setConnected: (connected) =>
    set({ isConnected: connected }),

  setStats: (stats) =>
    set({ stats }),

  setAlertIncident: (incident) =>
    set({ alertIncident: incident }),

  getFilteredIncidents: () => {
    const { incidents, filter } = get()
    return incidents.filter((inc) => {
      if (filter.minConfidence > 0 && inc.confidenceScore < filter.minConfidence) return false
      if (filter.eventTypes.length > 0 && !filter.eventTypes.includes(inc.eventType)) return false
      if (filter.searchQuery) {
        const q = filter.searchQuery.toLowerCase()
        if (!inc.title.toLowerCase().includes(q) && !inc.location.toLowerCase().includes(q)) return false
      }
      if (filter.dateRange) {
        const t = new Date(inc.firstReportedAt).getTime()
        if (t < filter.dateRange.from.getTime() || t > filter.dateRange.to.getTime()) return false
      }
      return true
    })
  },
}))
