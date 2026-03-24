import { useEffect } from 'react'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useJourneyStore } from '../store/useJourneyStore'

gsap.registerPlugin(ScrollTrigger)

export function useScrollEngine() {
  const setScrollProgress = useJourneyStore((state) => state.setScrollProgress)

  useEffect(() => {
    // Check for mobile match media
    const isMobile = typeof window !== 'undefined' && window.matchMedia('(max-width: 768px)').matches

    const lenis = new Lenis({
      duration: 1.8,
      easing: (t) => 1 - Math.pow(1 - t, 4),
      orientation: 'vertical',
      smoothWheel: true,
      // On mobile we don't need the multiplier hack because we halved the physical scroll distance in App.jsx
      wheelMultiplier: isMobile ? 1.0 : 0.9
    })

    function raf(time) {
      lenis.raf(time)
      requestAnimationFrame(raf)
    }
    const req = requestAnimationFrame(raf)

    let ticking = false
    const st = ScrollTrigger.create({
      trigger: '#scroll-container',
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => {
        // Optimized: Throttle state updates using rAF (Pillar 2: Performance Remediation)
        if (!ticking) {
          window.requestAnimationFrame(() => {
            setScrollProgress(self.progress)
            ticking = false
          })
          ticking = true
        }
      }
    })

    return () => {
      cancelAnimationFrame(req)
      lenis.destroy()
      st.kill()
    }
  }, [setScrollProgress])

  return null
}
