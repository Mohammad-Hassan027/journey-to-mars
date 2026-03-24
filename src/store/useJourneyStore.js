import { create } from 'zustand'

export const useJourneyStore = create((set) => ({
  scrollProgress: 0,
  setScrollProgress: (progress) => set({ scrollProgress: progress })
}))

export const getPhase = (p) => {
  if (p < 0.215) return 'launch'
  if (p < 0.50) return 'cruise'
  if (p < 0.714) return 'descent'
  return 'surface'
}
