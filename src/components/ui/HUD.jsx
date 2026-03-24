import React, { useEffect, useRef } from 'react'
import { useJourneyStore, getPhase } from '../../store/useJourneyStore'

const PHASES = ['EARTH', 'SPACE', 'MARS', 'SURFACE']

/**
 * HUD Component manages the mission progress navigation.
 * Uses direct DOM manipulation for scroll tracking to maintain 60fps.
 */
export function HUD() {
  const containerRef = useRef()
  const dotsRef = useRef([])
  const labelsRef = useRef([])

  useEffect(() => {
    const unsub = useJourneyStore.subscribe(
      (state) => state.scrollProgress,
      (p) => {
         const phaseStr = getPhase(p)
         const activeIdx = phaseStr === 'launch' ? 0 : phaseStr === 'cruise' ? 1 : phaseStr === 'descent' ? 2 : 3
         
         dotsRef.current.forEach((dot, idx) => {
            if (dot) {
               dot.style.transform = idx === activeIdx ? 'scale(1.8)' : 'scale(1)'
               dot.style.background = idx === activeIdx ? '#fff' : 'rgba(255,255,255,0.4)'
               dot.style.opacity = idx === activeIdx ? '1' : '0.4'
            }
         })
         
         labelsRef.current.forEach((label, idx) => {
             if (label) {
                label.style.opacity = idx === activeIdx ? '1' : '0'
                label.style.color = idx === activeIdx ? '#fff' : 'rgba(255,255,255,0.5)'
                label.style.transform = idx === activeIdx ? 'translateX(0)' : 'translateX(10px)'
                // Add underline effect via CSS variable or class
                label.style.borderBottom = idx === activeIdx ? '1px solid rgba(255,255,255,0.5)' : 'none'
             }
         })
      }
    )
    return () => unsub()
  }, [])

  return (
    <nav ref={containerRef} className="fixed top-12 right-12 z-20 flex flex-col items-end gap-8 pointer-events-none">
      {PHASES.map((name, i) => (
        <div key={name} className="flex items-center gap-4 group">
          <span 
            ref={el => labelsRef.current[i] = el}
            className="text-[11px] font-bold uppercase tracking-[0.3em] text-white/50 transition-all duration-500 opacity-0 translate-x-[10px] pb-1"
          >
            {name}
          </span>
          <div 
            ref={el => dotsRef.current[i] = el}
            className="w-[4px] h-[4px] bg-white/40 rounded-full transition-all duration-500 ml-2"
          />
        </div>
      ))}
    </nav>
  )
}
