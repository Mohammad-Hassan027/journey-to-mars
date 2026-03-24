import { create } from 'zustand'
import { PHASE_PROGRESS } from '../data/journeyBeats'

export const useJourneyStore = create((set) => ({
  scrollProgress: 0,
  setScrollProgress: (progress) => set({ scrollProgress: progress })
}))

/**
 * Returns the current mission phase based on normalized scroll progress (0-1).
 * Uses computed phase boundaries from journeyBeats.js.
 */
export const getPhase = (p) => {
  if (p < PHASE_PROGRESS.cruise.start) return 'launch'
  if (p < PHASE_PROGRESS.descent.start) return 'cruise'
  if (p < PHASE_PROGRESS.surface.start) return 'descent'
  return 'surface'
}
