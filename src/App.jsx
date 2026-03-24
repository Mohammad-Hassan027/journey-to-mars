import React, { Suspense, useEffect, useRef, useMemo, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { PerspectiveCamera, PerformanceMonitor, AdaptiveDpr } from '@react-three/drei'
import * as THREE from 'three'
import gsap from 'gsap'

import { useJourneyStore } from './store/useJourneyStore'
import { useScrollEngine } from './hooks/useScrollEngine'
import { useAudioEngine } from './hooks/useAudioEngine'
import { Starship } from './components/scene/Starship'
import { Particles } from './components/scene/Particles'
import { Environment } from './components/scene/Environment'
import { PostFX } from './components/scene/PostFX'
import BeatCard from './components/ui/BeatCard'
import { HUD } from './components/ui/HUD'
import { ScrollIndicator } from './components/ui/ScrollIndicator'
import { BEATS, SCROLL_HEIGHT_VH } from './data/journeyBeats'

/**
 * CameraController implements a cinematic splined path for both position and lookAt.
 * This eliminates snapping and fragmented if/else logic.
 */
function CameraController() {
  const scrollProgress = useJourneyStore((state) => state.scrollProgress)
  const currentLookAt = useRef(new THREE.Vector3(0, 0, 0))

  // Define position spline with 5 narrative-driven control points
  const positionCurve = useMemo(() => {
    return new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -6, 20),   // p=0.00: Launch Pad
      new THREE.Vector3(14, 3, 0),    // p=0.25: Earth Orbit achieved
      new THREE.Vector3(8, 2, 12),    // p=0.55: Deep Space / Cruise
      new THREE.Vector3(2, -3, 5),    // p=0.80: Descent / Aerobraking
      new THREE.Vector3(5, -1.5, 8)   // p=1.00: Mars Surface Exploration
    ])
  }, [])

  // Define lookAt spline with 5 matching control points
  const lookAtCurve = useMemo(() => {
    return new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),     // Launch
      new THREE.Vector3(0, 2, 0),     // Orbital survey
      new THREE.Vector3(0, 0, 0),     // Cruise
      new THREE.Vector3(0, -5, 0),    // Landing burn
      new THREE.Vector3(0, -4, 0)     // Rover exploration
    ])
  }, [])

  useFrame((state) => {
    const t = scrollProgress
    const camera = state.camera

    // Sample curves at current normalized scroll position
    const camPos = positionCurve.getPoint(t)
    const lookTarget = lookAtCurve.getPoint(t)

    // Smooth interpolation (lerp lag) to prevent jitter and add physical weight
    camera.position.lerp(camPos, 0.06)
    currentLookAt.current.lerp(lookTarget, 0.06)
    camera.lookAt(currentLookAt.current)
  })

  return null
}

function Hero() {
  const container = useRef()
  
  useEffect(() => {
    gsap.fromTo(container.current.children, 
      { opacity: 0, y: 30 },
      { opacity: 1, y: 0, duration: 1.2, stagger: 0.2, ease: 'power3.out', delay: 0.1 }
    )
  }, [])

  return (
    <div className="absolute top-0 w-full h-[100vh] flex flex-col items-center justify-center text-center z-10 pointer-events-none px-4">
      <div ref={container}>
        <p className="text-[14px] tracking-[0.2em] font-bold uppercase text-white/50 mb-8 font-space">MISSION LOG — 2031</p>
        <h1 className="text-[5rem] md:text-[96px] font-space font-light text-white leading-[1.0] mb-8 whitespace-pre-line tracking-tight">
          {"Journey\nto Mars"}
        </h1>
        <p className="text-xl md:text-2xl text-white/70 tracking-wide font-light">226 million kilometres. 7 months. One ship.</p>
      </div>
    </div>
  )
}

export default function JourneyPage() {
  useScrollEngine()
  const { update: updateAudio } = useAudioEngine()
  const scrollProgress = useJourneyStore((state) => state.scrollProgress)
  const [dpr, setDpr] = useState(1)

  // Determine effective height based on viewport for mobile optimization (Pillar 4b)
  const isMobile = typeof window !== 'undefined' && window.matchMedia('(max-width: 768px)').matches
  const effectiveHeight = isMobile ? Math.round(SCROLL_HEIGHT_VH * 0.5) : SCROLL_HEIGHT_VH

  // Sync audio with scroll progress
  useEffect(() => {
    updateAudio(scrollProgress)
  }, [scrollProgress, updateAudio])

  return (
    <>
      <div className="fixed inset-0 z-0 bg-[#000] pointer-events-none">
        <Canvas dpr={dpr}>
          {/* PerformanceMonitor handles automatic DPR throttling (Pillar 2a) */}
          <PerformanceMonitor
            onIncline={() => setDpr(Math.min(2, dpr + 0.5))}
            onDecline={() => setDpr(Math.max(0.2, dpr - 0.2))}
          >
            <AdaptiveDpr pixelated />
            <PerspectiveCamera makeDefault fov={50} />
            <CameraController />
            
            <Suspense fallback={null}>
              <Starship />
              <Particles />
              <Environment />
            </Suspense>
            
            {/* Cinematic post-processing layer restored after environment stabilization */}
            <PostFX />
          </PerformanceMonitor>
        </Canvas>
      </div>

      <HUD />
      <ScrollIndicator />

      {/* Dynamic scroll height controlled by mission beats and device type (Pillar 4a) */}
      <div 
        id="scroll-container" 
        className="relative z-10 w-full" 
        style={{ height: `${effectiveHeight}vh` }}
      >
        <Hero />
        {BEATS.map((beat) => (
          <BeatCard key={beat.id} {...beat} />
        ))}
      </div>
    </>
  )
}
