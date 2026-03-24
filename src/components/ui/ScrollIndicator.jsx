import React, { useEffect, useRef, useState } from 'react'
import { useJourneyStore, getPhase } from '../../store/useJourneyStore'

export function ScrollIndicator() {
  const ref = useRef()
  const textRef = useRef()
  const [prompt, setPrompt] = useState('SCROLL TO LAUNCH')

  useEffect(() => {
    const unsub = useJourneyStore.subscribe(
      (state) => state.scrollProgress,
      (p) => {
        if (ref.current) {
          // Fade logic: Hide near the end of a phase or when scrolling
          // We'll keep it visible until 5% of total progress for the initial prompt,
          // then update and show temporarily at phase boundaries if we want,
          // but the requirement says "dynamically update this prompt based on the user's scroll position".
          
          const phase = getPhase(p)
          let newPrompt = 'SCROLL TO LAUNCH'
          if (phase === 'cruise') newPrompt = 'SCROLL TO MARS'
          if (phase === 'descent') newPrompt = 'SCROLL TO ATMOSPHERE'
          if (phase === 'surface') newPrompt = 'SCROLL TO SURFACE'
          
          if (newPrompt !== prompt) {
            setPrompt(newPrompt)
          }

          // Dynamic opacity: visible at start, fades as you scroll, 
          // but we can make it persist slightly if needed.
          // For now, let's keep the user's fade logic but adjust it for the whole journey.
          // Actually, let's make it smarter: show it briefly during transitions.
          if (p > 0.02 && p < 0.95) {
             ref.current.style.opacity = '0.4'
          } else if (p >= 0.95) {
             ref.current.style.opacity = '0'
          } else {
             ref.current.style.opacity = '1'
          }
        }
      }
    )
    return () => unsub()
  }, [prompt])

  return (
    <div 
      ref={ref} 
      className="fixed bottom-8 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center pointer-events-none transition-all duration-500 mix-blend-difference"
    >
      <div className="w-[1px] h-12 bg-gradient-to-b from-white to-transparent opacity-50 mb-3" />
      <span ref={textRef} className="text-[10px] text-white/50 tracking-[0.2em] font-semibold uppercase transition-all duration-300">
        {prompt}
      </span>
      <svg className="w-4 h-4 text-white/50 mt-1 animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M19 14l-7 7m0 0l-7-7m7 7V3"></path>
      </svg>
    </div>
  )
}
