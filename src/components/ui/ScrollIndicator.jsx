import React, { useEffect, useRef } from 'react'
import { useJourneyStore } from '../../store/useJourneyStore'

export function ScrollIndicator() {
  const ref = useRef()

  useEffect(() => {
    const unsub = useJourneyStore.subscribe(
      (state) => state.scrollProgress,
      (p) => {
        if (ref.current) {
          // Fade completely after 5%
          if (p > 0.05) {
            ref.current.style.opacity = '0'
          } else {
            ref.current.style.opacity = `${1 - (p / 0.05)}`
          }
        }
      }
    )
    return () => unsub()
  }, [])

  return (
    <div ref={ref} className="fixed bottom-8 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center pointer-events-none transition-opacity duration-300 mix-blend-difference">
      <div className="w-[1px] h-12 bg-gradient-to-b from-white to-transparent opacity-50 mb-3" />
      <span className="text-[10px] text-white/50 tracking-[0.2em] font-semibold uppercase">Scroll to Launch</span>
      <svg className="w-4 h-4 text-white/50 mt-1 animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M19 14l-7 7m0 0l-7-7m7 7V3"></path></svg>
    </div>
  )
}
