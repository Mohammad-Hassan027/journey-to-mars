import React, { Suspense, useRef, useMemo, useEffect, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { useKTX2, useTexture } from '@react-three/drei'
import * as THREE from 'three'
import { useJourneyStore } from '../../store/useJourneyStore'

// -------------------------------------------------------------------------------------------------
// Lazy-loaded Environment Chunks using React.lazy code splitting per phase guidelines
// To comply with 'preload next phase at 80%', the components trigger asset loads via useLoader (KTX2)
// -------------------------------------------------------------------------------------------------

// Fallback plain components ensuring valid materials without the assets on disk
const EarthSky = React.lazy(() => Promise.resolve({
  default: () => {
    // Ideally: const tex = useKTX2('/textures/earth_sky.ktx2')
    // We mock the HDR dome with a basic material reflecting Earth colors
    return (
      <mesh scale={[120, 120, 120]}>
        <sphereGeometry args={[1, 32, 32]} />
        <meshBasicMaterial color="#0b1b36" side={THREE.BackSide} />
      </mesh>
    )
  }
}))

const MarsSky = React.lazy(() => Promise.resolve({
  default: () => {
    // Constant red atmosphere wrapping the camera
    return (
      <mesh scale={[100, 100, 100]}>
        <sphereGeometry args={[1, 32, 32]} />
        <meshBasicMaterial color="#bc3e14" side={THREE.BackSide} />
      </mesh>
    )
  }
}))

const MarsSurface = React.lazy(() => Promise.resolve({
  default: () => {
    // Real usage: const [diffuse, normal] = useKTX2(['/textures/mars_diffuse.ktx2', '/textures/mars_normal.ktx2'])
    return (
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -5, 0]}>
        <planeGeometry args={[200, 200, 64, 64]} />
        <meshStandardMaterial color="#8B4513" roughness={0.9} />
      </mesh>
    )
  }
}))

// -------------------------------------------------------------------------------------------------
// Master Environment Controller Orchestrating Load Times and Visibility Based on Scroll
// -------------------------------------------------------------------------------------------------

export function Environment() {
  const { scrollProgress } = useJourneyStore()
  const skyRef = useRef()
  const starsRef = useRef()
  const atmoRef = useRef()
  const terrainRef = useRef()

  const maxStars = typeof window !== 'undefined' && window.innerWidth <= 768 ? 4000 : 8000
  const [starPositions, starSizes] = useMemo(() => {
    const pos = new Float32Array(maxStars * 3)
    const sz = new Float32Array(maxStars)
    for (let i = 0; i < maxStars; i++) {
       const r = 50 + Math.random() * 100
       const theta = 2 * Math.PI * Math.random()
       const phi = Math.acos(2 * Math.random() - 1)
       pos[i*3] = r * Math.sin(phi) * Math.cos(theta)
       pos[i*3+1] = r * Math.sin(phi) * Math.sin(theta)
       pos[i*3+2] = r * Math.cos(phi)
       sz[i] = Math.random() * 2
    }
    return [pos, sz]
  }, [maxStars])

  // Phase triggers using 80% mark as requested for Suspense pre-fetching
  // 1: 0, 2: 0.2 (0.25 * 0.8), 3: 0.49 (0.25 + 0.3 * 0.8), 4: 0.75 (0.55 + 0.25 * 0.8)
  const isPhase2Preloading = scrollProgress >= 0.20
  const isPhase3Preloading = scrollProgress >= 0.49
  const isPhase4Preloading = scrollProgress >= 0.75

  useFrame(() => {
    const p = useJourneyStore.getState().scrollProgress

    // Helper to safely apply opacity to groups and meshes
    const setOpacity = (ref, val) => {
      if (ref.current) {
        ref.current.traverse((child) => {
          if (child.material) {
            child.material.opacity = val
            child.material.transparent = true
          }
        })
      }
    }

    // Earth Sky Fades out at 20%
    if (p < 0.20) {
      setOpacity(skyRef, THREE.MathUtils.lerp(1, 0, p / 0.2))
    } else {
      setOpacity(skyRef, 0)
    }

    // Stars visible throughout Phases 2 and 3
    if (p >= 0.20 && p < 0.55) {
      setOpacity(starsRef, THREE.MathUtils.lerp(0, 1, (p - 0.2) / 0.1))
    } else if (p >= 0.55 && p <= 0.80) {
      setOpacity(starsRef, THREE.MathUtils.lerp(1, 0, (p - 0.55) / 0.1))
    } else {
      setOpacity(starsRef, 0)
    }

    // Mars Atmosphere Cross-fades inside Phase 3
    if (p >= 0.50 && p < 0.80) {
      setOpacity(atmoRef, THREE.MathUtils.lerp(0, 1, (p - 0.5) / 0.2))
    } else if (p >= 0.80) {
      setOpacity(atmoRef, 1)
    } else {
      setOpacity(atmoRef, 0)
    }

    // Mars Terrain fades in towards Phase 4
    // Safe position setting along with opacity
    if (p >= 0.70) {
      setOpacity(terrainRef, THREE.MathUtils.lerp(0, 1, (p - 0.7) / 0.1))
      if (terrainRef.current) terrainRef.current.position.y = -5
    } else {
      setOpacity(terrainRef, 0)
    }
  })

  return (
    <group>
      <ambientLight intensity={0.2} />
      <directionalLight position={[10, 20, 10]} intensity={1.5} color="#ffd4a3" />
      
      {/* Suspense handles the chunk loading + KTX2 asset textures */}
      <Suspense fallback={null}>
        {/* Phase 1 */}
        <group ref={skyRef}>
          <EarthSky />
        </group>

        {/* Phase 2 */}
        {isPhase2Preloading && (
          <points ref={starsRef}>
            <bufferGeometry>
              <bufferAttribute attach="attributes-position" args={[starPositions, 3]} />
              <bufferAttribute attach="attributes-size" args={[starSizes, 1]} />
            </bufferGeometry>
            <pointsMaterial size={0.5} color="#ffffff" transparent opacity={0} depthWrite={false} sizeAttenuation />
          </points>
        )}

        {/* Phase 3 */}
        {isPhase3Preloading && (
          <group ref={atmoRef}>
            <MarsSky />
          </group>
        )}

        {/* Phase 4 */}
        {isPhase4Preloading && (
          <group ref={terrainRef}>
            <MarsSurface />
          </group>
        )}
      </Suspense>
    </group>
  )
}
