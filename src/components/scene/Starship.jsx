import React, { useRef, useMemo } from 'react'
import { useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useJourneyStore } from '../../store/useJourneyStore'
import { PHASE_PROGRESS } from '../../data/journeyBeats'

/**
 * Starship component handles the 3D representation and phase-based animations
 * of the vessel. It uses computed phase boundaries for seamless transitions.
 */
export function Starship(props) {
  const { nodes, materials } = useGLTF('/starship-opt.glb')
  const group = useRef()
  
  // Custom engine material for dynamic glow based on mission phase.
  const engineMaterial = useMemo(() => {
    const mat = materials.Starship ? materials.Starship.clone() : new THREE.MeshStandardMaterial({ color: '#111' })
    mat.emissive = new THREE.Color('#00ffff')
    mat.emissiveIntensity = 0
    return mat
  }, [materials])

  useFrame((state) => {
    const p = useJourneyStore.getState().scrollProgress

    if (group.current) {
      if (p < PHASE_PROGRESS.cruise.start) {
        // Phase 1: Launch - Ascending to orbit
        const t = p / PHASE_PROGRESS.cruise.start
        group.current.position.y = THREE.MathUtils.lerp(-10, 0, Math.pow(t, 2))
        group.current.rotation.y = 0
        group.current.rotation.z = 0
      } else if (p < PHASE_PROGRESS.descent.start) {
        // Phase 2: Cruise - Drifting through deep space
        const t = (p - PHASE_PROGRESS.cruise.start) / (PHASE_PROGRESS.descent.start - PHASE_PROGRESS.cruise.start)
        group.current.position.y = 0
        group.current.rotation.y = THREE.MathUtils.lerp(0, Math.PI * 0.1, t)
        group.current.rotation.z = 0
      } else if (p < PHASE_PROGRESS.surface.start) {
        // Phase 3: Descent - Re-entry and landing burn
        const t = (p - PHASE_PROGRESS.descent.start) / (PHASE_PROGRESS.surface.start - PHASE_PROGRESS.descent.start)
        group.current.rotation.z = THREE.MathUtils.lerp(0, Math.PI * 0.15, t) 
        group.current.position.y = THREE.MathUtils.lerp(0, -5, t)
      } else {
        // Phase 4: Surface - Stationary on Mars
        group.current.position.y = -5
        group.current.rotation.z = Math.PI * 0.15
      }
    }

    // Engine emissive intensity pulse synced with propulsion phases
    let enginePulse = 0
    if (p < PHASE_PROGRESS.cruise.start) {
      enginePulse = THREE.MathUtils.lerp(0, 8, p / PHASE_PROGRESS.cruise.start)
    } else if (p < PHASE_PROGRESS.descent.start) {
      enginePulse = 1.5 + Math.sin(state.clock.elapsedTime * 4) * 0.5 // Idle maintenance pulse
    } else if (p < PHASE_PROGRESS.surface.start) {
      // High intensity retro-burn peak in middle of descent
      const descentT = (p - PHASE_PROGRESS.descent.start) / (PHASE_PROGRESS.surface.start - PHASE_PROGRESS.descent.start)
      enginePulse = Math.sin(descentT * Math.PI) * 12
    }
    
    engineMaterial.emissiveIntensity = enginePulse
  })

  return (
    <group ref={group} {...props} dispose={null}>
      {/* Normalized scale for the viewport scene */}
      <group scale={[0.003, 0.003, 0.003]}>
        <group position={[0, -5293.177, -42.376]} rotation={[Math.PI / 2, 0, 0]}>
          <group rotation={[-Math.PI, 0, 0]}>
            <mesh geometry={nodes.Bow_Window001_Starship_0.geometry} material={materials.Starship} rotation={[0, 0, Math.PI / 2]} scale={100} />
            <mesh geometry={nodes.Primary_Hull001_Starship_0.geometry} material={materials.Starship} rotation={[0, 0, Math.PI / 2]} scale={100} />
            <mesh geometry={nodes.Cargo_Doors001_Starship_0.geometry} material={materials.Starship} rotation={[0, 0, Math.PI / 2]} scale={100} />
            
            <mesh geometry={nodes.SeaLev_Raptors_LP001_Starship_0.geometry} material={engineMaterial} position={[0, 0, 123.114]} rotation={[0, 0, Math.PI / 2]} scale={[65.532, 65.532, 81.725]} />
            <mesh geometry={nodes.Vacuum_Raptors_LP001_Starship_0.geometry} material={engineMaterial} rotation={[0, 0, -Math.PI / 2]} scale={[65.532, 65.532, 81.725]} />
            
            <mesh geometry={nodes.Cargo_DropBoxes001_Starship_0.geometry} material={materials.Starship} position={[-1.126, -0.26, 0]} rotation={[0, 0, -Math.PI / 6]} scale={100} />
            <mesh geometry={nodes.Cabin_WindowInset001_Starship_0.geometry} material={materials.Starship} rotation={[0, 0, Math.PI / 2]} scale={100} />
            <mesh geometry={nodes.Cabin_Windows001_Starship_0.geometry} material={materials.Starship} rotation={[0, 0, Math.PI / 2]} scale={100} />
          </group>
        </group>
      </group>
    </group>
  )
}

useGLTF.preload('/starship-opt.glb')
