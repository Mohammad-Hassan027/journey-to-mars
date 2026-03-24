import React, { Suspense, useEffect, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { PerspectiveCamera } from '@react-three/drei'
import * as THREE from 'three'
import gsap from 'gsap'

import { useJourneyStore, getPhase } from './store/useJourneyStore'
import { useScrollEngine } from './hooks/useScrollEngine'
import { Starship } from './components/scene/Starship'
import { Particles } from './components/scene/Particles'
import { Environment } from './components/scene/Environment'
import BeatCard from './components/ui/BeatCard'
import { HUD } from './components/ui/HUD'
import { ScrollIndicator } from './components/ui/ScrollIndicator'
import { BEATS } from './data/journeyBeats'

function CameraController() {
  const { scrollProgress } = useJourneyStore()
  
  useFrame((state) => {
    const p = scrollProgress
    const camera = state.camera

    if (p < 0.215) {
      // Phase 1: Launch
      camera.position.lerp(new THREE.Vector3(0, -6, 20), 0.1)
      const targetRotation = new THREE.Euler(0.1, 0, 0)
      camera.quaternion.slerp(new THREE.Quaternion().setFromEuler(targetRotation), 0.1)
    } else if (p < 0.50) {
      // Phase 2: Cruise
      const t = (p - 0.215) / 0.285
      const angle = THREE.MathUtils.lerp(0, Math.PI / 3, t)
      const orbitPos = new THREE.Vector3(Math.sin(angle) * 15, 0, Math.cos(angle) * 15)
      camera.position.lerp(orbitPos, 0.05)
      const targetLook = new THREE.Vector3(0, 0, 0)
      const currentLookAt = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion).add(camera.position)
      currentLookAt.lerp(targetLook, 0.1)
      camera.lookAt(currentLookAt)
    } else if (p < 0.714) {
      // Phase 3: Descent
      const t = (p - 0.50) / 0.214
      const targetPos = new THREE.Vector3(0, -6 + t * 2, 10 - t * 4)
      camera.position.lerp(targetPos, 0.1)
      camera.lookAt(0, -5, 0)
    } else {
      // Phase 4: Surface
      const targetPos = new THREE.Vector3(Math.sin(state.clock.elapsedTime * 0.1) * 2, -4, 5)
      camera.position.lerp(targetPos, 0.05)
      camera.lookAt(0, -4, 0)
    }
  })
  
  return null
}

function Hero() {
  const container = useRef()
  
  useEffect(() => {
    // 1.2s staggered fade in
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
  useScrollEngine() // Initialize precise length tuning, attachement and Zustand synchronization

  return (
    <>
      <div className="fixed inset-0 z-0 bg-[#000] pointer-events-none">
        <Canvas dpr={(typeof window !== 'undefined' && window.innerWidth <= 768) ? 1 : [1, 2]}>
          <PerspectiveCamera makeDefault position={[0, -5, 20]} fov={50} />
          <CameraController />
          <Suspense fallback={null}>
            <Starship />
            <Particles />
            <Environment />
          </Suspense>
        </Canvas>
      </div>

      <HUD />
      <ScrollIndicator />

      {/* 2800vh explicitly forced constraint per instruction */}
      <div id="scroll-container" className="relative z-10 w-full" style={{ height: '2800vh' }}>
        <Hero />
        {BEATS.map((beat) => (
          <BeatCard key={beat.id} {...beat} />
        ))}
      </div>
    </>
  )
}
