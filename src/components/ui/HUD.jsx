import React, { useEffect, useRef } from 'react'
import { useJourneyStore, getPhase } from '../../store/useJourneyStore'

const PHASES = ['EARTH', 'SPACE', 'MARS', 'SURFACE']

export function HUD() {
  const containerRef = useRef()
  const dotsRef = useRef([])
  const labelsRef = useRef([])

  useEffect(() => {
    // HUD progresses via direct DOM mutation NOT state to avoid re-rendering layout tree on tick.
    const unsub = useJourneyStore.subscribe(
      (state) => state.scrollProgress,
      (p) => {
         const phaseStr = getPhase(p)
         const activeIdx = phaseStr === 'launch' ? 0 : phaseStr === 'cruise' ? 1 : phaseStr === 'descent' ? 2 : 3
         
         dotsRef.current.forEach((dot, idx) => {
            if (dot) {
               dot.style.transform = idx === activeIdx ? 'scale(1.5)' : 'scale(1)'
               dot.style.opacity = idx === activeIdx ? '1' : '0.4'
            }
         })
         
         labelsRef.current.forEach((label, idx) => {
             if (label) {
                label.style.opacity = idx === activeIdx ? '1' : '0'
                label.style.transform = idx === activeIdx ? 'translateX(0)' : 'translateX(10px)'
             }
         })
      }
    )
    return () => unsub()
  }, [])

  return (
    <div ref={containerRef} className="fixed top-8 right-8 z-20 flex flex-col items-end gap-6 pointer-events-none">
      {PHASES.map((name, i) => (
        <div key={name} className="flex items-center gap-4">
          <span 
            ref={el => labelsRef.current[i] = el}
            className="text-[10px] font-bold uppercase tracking-widest text-white transition-all duration-300 opacity-0 translate-x-[10px]"
          >
            {name}
          </span>
          <div 
            ref={el => dotsRef.current[i] = el}
            className="w-[6px] h-[6px] bg-white rounded-full transition-all duration-300 opacity-40 ml-2"
          />
        </div>
      ))}
    </div>
  )
}
