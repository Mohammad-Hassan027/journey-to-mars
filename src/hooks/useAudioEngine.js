import { useEffect, useRef, useCallback } from 'react'
import { Howl } from 'howler'
import { PHASE_PROGRESS } from '../data/journeyBeats'

/**
 * useAudioEngine manages the spatial atmospheric audio for the journey.
 * It uses Howler.js for crossfading four persistent loops based on the mission phase.
 */
export function useAudioEngine() {
  const sounds = useRef(null)
  const activePhase = useRef(null)
  const hasStarted = useRef(false)

  useEffect(() => {
    // Initialize 4 loops at volume 0. 
    // They are preloaded and persistent throughout the session.
    sounds.current = {
      launch: new Howl({
        src: ['/audio/launch_rumble.mp3'],
        loop: true,
        html5: false,
        volume: 0,
        preload: true,
      }),
      cruise: new Howl({
        src: ['/audio/deep_space.mp3'],
        loop: true,
        html5: false,
        volume: 0,
        preload: true,
      }),
      descent: new Howl({
        src: ['/audio/descent_burn.mp3'],
        loop: true,
        html5: false,
        volume: 0,
        preload: true,
      }),
      surface: new Howl({
        src: ['/audio/mars_wind.mp3'],
        loop: true,
        html5: false,
        volume: 0,
        preload: true,
      })
    }

    const startAudio = () => {
      if (hasStarted.current) return
      hasStarted.current = true
      
      // Start all loops simultaneously, they'll be silent (vol 0) initially.
      Object.values(sounds.current).forEach(s => s.play())
      
      // Clean up event listeners.
      document.removeEventListener('click', startAudio)
      document.removeEventListener('touchstart', startAudio)
    }

    document.addEventListener('click', startAudio)
    document.addEventListener('touchstart', startAudio)

    return () => {
      Object.values(sounds.current).forEach(s => s.unload())
      document.removeEventListener('click', startAudio)
      document.removeEventListener('touchstart', startAudio)
    }
  }, [])

  const update = useCallback((p) => {
    if (!sounds.current || !hasStarted.current) return

    // Determine target phase from normalized progress and computed boundaries.
    let targetPhase = 'surface'
    if (p < PHASE_PROGRESS.cruise.start) targetPhase = 'launch'
    else if (p < PHASE_PROGRESS.descent.start) targetPhase = 'cruise'
    else if (p < PHASE_PROGRESS.surface.start) targetPhase = 'descent'

    if (targetPhase !== activePhase.current) {
      // Crossfade: active sound to 1.0, all others to 0.0 over 2000ms.
      Object.entries(sounds.current).forEach(([key, sound]) => {
        if (key === targetPhase) {
          sound.fade(sound.volume(), 1.0, 2000)
        } else {
          sound.fade(sound.volume(), 0, 2000)
        }
      })
      activePhase.current = targetPhase
    }
  }, [])

  return { update }
}
