import { useEffect } from 'react'
import Lenis from 'lenis'
import gsap from 'gsap'
import ScrollTrigger from 'gsap/ScrollTrigger'
import { useJourneyStore } from '../store/useJourneyStore'

gsap.registerPlugin(ScrollTrigger)

export function useScrollEngine() {
  const setScrollProgress = useJourneyStore((state) => state.setScrollProgress)

  useEffect(() => {
    const isMobile = typeof window !== 'undefined' && window.innerWidth <= 768

    const lenis = new Lenis({
      duration: 1.8,
      easing: (t) => 1 - Math.pow(1 - t, 4),
      orientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: isMobile ? 0.6 : 0.9 // Slower scrolling intentionally
    })

    function raf(time) {
      lenis.raf(time)
      requestAnimationFrame(raf)
    }
    const req = requestAnimationFrame(raf)

    const st = ScrollTrigger.create({
      trigger: '#scroll-container',
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => {
        setScrollProgress(self.progress)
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
