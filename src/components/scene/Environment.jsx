import React, { Suspense, useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useJourneyStore } from '../../store/useJourneyStore'
import { PHASE_PROGRESS } from '../../data/journeyBeats'

// -------------------------------------------------------------------------------------------------
// Environment Chunks: Individual scene layers for different mission phases.
// -------------------------------------------------------------------------------------------------

const EarthSky = () => (
  <mesh scale={[120, 120, 120]}>
    <sphereGeometry args={[1, 32, 32]} />
    <meshBasicMaterial color="#0b1b36" side={THREE.BackSide} transparent />
  </mesh>
)

const MarsSky = () => (
  <mesh scale={[110, 110, 110]}>
    <sphereGeometry args={[1, 32, 32]} />
    <meshBasicMaterial color="#7a2e1c" side={THREE.BackSide} transparent />
  </mesh>
)

const MarsSurface = () => (
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -5, 0]}>
    <planeGeometry args={[400, 400, 32, 32]} />
    <meshStandardMaterial color="#8b3a16" roughness={1} transparent />
  </mesh>
)

/**
 * Environment component orchestrates the global scene lighting, skyboxes, and terrain.
 * It uses PHASE_PROGRESS to trigger transitions between Earth orbit, deep space, and Mars.
 */
export function Environment() {
  const skyRef = useRef()
  const starsRef = useRef()
  const atmoRef = useRef()
  const terrainRef = useRef()

  // Procedural starfield for cruise phase
  const maxStars = typeof window !== 'undefined' && window.matchMedia('(max-width: 768px)').matches ? 3000 : 8000
  const [starPositions] = useMemo(() => {
    const pos = new Float32Array(maxStars * 3)
    for (let i = 0; i < maxStars; i++) {
       const r = 40 + Math.random() * 80
       const theta = 2 * Math.PI * Math.random()
       const phi = Math.acos(2 * Math.random() - 1)
       pos[i*3] = r * Math.sin(phi) * Math.cos(theta)
       pos[i*3+1] = r * Math.sin(phi) * Math.sin(theta)
       pos[i*3+2] = r * Math.cos(phi)
    }
    return [pos]
  }, [maxStars])

  useFrame((state) => {
    const p = useJourneyStore.getState().scrollProgress

    const setOpacity = (ref, val) => {
      if (ref.current) {
        ref.current.traverse((child) => {
          if (child.material) {
            child.material.opacity = val
            child.material.transparent = true
            child.visible = val > 0.001
          }
        })
      }
    }

    // 1. Earth Atmosphere Fade-out
    if (p < PHASE_PROGRESS.cruise.start) {
      setOpacity(skyRef, THREE.MathUtils.lerp(1, 0, p / PHASE_PROGRESS.cruise.start))
    } else {
      setOpacity(skyRef, 0)
    }

    // 2. Stars visibility (Cruise and early Descent)
    if (p >= PHASE_PROGRESS.cruise.start && p < PHASE_PROGRESS.descent.start) {
      setOpacity(starsRef, 1)
    } else if (p >= PHASE_PROGRESS.descent.start && p < PHASE_PROGRESS.surface.start) {
      // Fade stars as Martian atmosphere thickens
      const t = (p - PHASE_PROGRESS.descent.start) / (PHASE_PROGRESS.surface.start - PHASE_PROGRESS.descent.start)
      setOpacity(starsRef, THREE.MathUtils.lerp(1, 0, t * 2))
    } else {
      setOpacity(starsRef, 0)
    }

    // 3. Mars Atmosphere Fade-in
    if (p >= PHASE_PROGRESS.descent.start && p < PHASE_PROGRESS.surface.start) {
      const t = (p - PHASE_PROGRESS.descent.start) / (PHASE_PROGRESS.surface.start - PHASE_PROGRESS.descent.start)
      setOpacity(atmoRef, THREE.MathUtils.lerp(0, 1, t))
    } else if (p >= PHASE_PROGRESS.surface.start) {
      setOpacity(atmoRef, 1)
    } else {
      setOpacity(atmoRef, 0)
    }

    // 4. Mars Terrain Appearance
    if (p >= PHASE_PROGRESS.descent.start) {
      const t = (p - PHASE_PROGRESS.descent.start) / (PHASE_PROGRESS.surface.start - PHASE_PROGRESS.descent.start)
      // Exponential terrain reveal for dramatic landing
      const terrainOpacity = Math.pow(Math.max(0, (t - 0.5) * 2), 2)
      setOpacity(terrainRef, terrainOpacity)
    } else {
      setOpacity(terrainRef, 0)
    }
  })

  return (
    <group>
      <ambientLight intensity={0.4} />
      <directionalLight position={[10, 20, 10]} intensity={2} color="#ffd4a3" />
      
      <group ref={skyRef}>
        <EarthSky />
      </group>

      <points ref={starsRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[starPositions, 3]} />
        </bufferGeometry>
        <pointsMaterial size={0.3} color="#ffffff" transparent opacity={0} depthWrite={false} sizeAttenuation />
      </points>

      <group ref={atmoRef}>
        <MarsSky />
      </group>

      <group ref={terrainRef}>
        <MarsSurface />
      </group>
    </group>
  )
}
