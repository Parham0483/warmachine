import { useShallow } from 'zustand/react/shallow'
import { useIncidentStore } from '../store/incidentStore'

export function useFilteredIncidents() {
  return useIncidentStore(useShallow((state) => state.getFilteredIncidents()))
}

export function useSelectedIncident() {
  return useIncidentStore((state) => state.selectedIncident)
}

export function useConnectionStatus() {
  return useIncidentStore((state) => state.isConnected)
}

export function useStats() {
  return useIncidentStore((state) => state.stats)
}
