import React, { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useJourneyStore } from '../../store/useJourneyStore'
import { PHASE_PROGRESS } from '../../data/journeyBeats'

/**
 * Particles component manages the environmental effects (launch smoke, starfield, sandstorms).
 * It uses customized shaders to drive movement based on the misson phase.
 */
export function Particles() {
  const pointsRef = useRef()
  const linesRef = useRef()
  
  // Adaptive particle count based on device performance profile
  const isMobile = typeof window !== 'undefined' && window.matchMedia('(max-width: 768px)').matches
  const maxParticles = isMobile ? 3000 : 7000

  const particlesGeometry = useMemo(() => {
    const geo = new THREE.BufferGeometry()
    const positions = new Float32Array(maxParticles * 3)
    const phases = new Float32Array(maxParticles)
    for (let i = 0; i < maxParticles; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 50
      positions[i * 3 + 1] = (Math.random() - 0.5) * 50
      positions[i * 3 + 2] = (Math.random() - 0.5) * 50
      phases[i] = Math.random()
    }
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1))
    return geo
  }, [maxParticles])

  const particlesMaterial = useMemo(() => new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPhase: { value: 0 }, // 0: Launch (y-axis), 1: Sandstorm (x-axis)
      uOpacity: { value: 0 },
      uColor: { value: new THREE.Color('#aaaaaa') }
    },
    vertexShader: `
      uniform float uTime;
      uniform float uPhase;
      attribute float aPhase;
      void main() {
        vec3 pos = position;
        float speed = mix(25.0, 15.0, uPhase);
        
        if (uPhase < 0.5) {
          // Launch smoke: Rapid vertical descent simulation
          float flow = uTime * speed * (aPhase + 0.5);
          pos.y = mod(pos.y - flow + 25.0, 50.0) - 25.0;
        } else {
          // Mars sandstorm: Horizontal drift
          float flow = uTime * speed * (aPhase + 0.5);
          pos.x = mod(pos.x - flow + 25.0, 50.0) - 25.0;
        }

        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        gl_Position = projectionMatrix * mvPosition;
        gl_PointSize = mix(20.0, 12.0, uPhase) * (15.0 / -mvPosition.z);
      }
    `,
    fragmentShader: `
      uniform float uOpacity;
      uniform vec3 uColor;
      void main() {
        float d = distance(gl_PointCoord, vec2(0.5));
        if(d > 0.5) discard;
        float alpha = (0.5 - d) * 2.0 * uOpacity;
        if(alpha < 0.01) discard;
        gl_FragColor = vec4(uColor, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  }), [])

  // Line segments for deep space velocity streaks (cruise phase)
  const maxLines = isMobile ? 150 : 350
  const linesGeometry = useMemo(() => {
    const geo = new THREE.BufferGeometry()
    const positions = new Float32Array(maxLines * 6)
    for (let i = 0; i < maxLines; i++) {
        const x = (Math.random() - 0.5) * 60
        const y = (Math.random() - 0.5) * 60
        const z = (Math.random() - 0.5) * 60
        const len = 4 + Math.random() * 10
        positions[i * 6]     = x
        positions[i * 6 + 1] = y
        positions[i * 6 + 2] = z
        positions[i * 6 + 3] = x
        positions[i * 6 + 4] = y
        positions[i * 6 + 5] = z + len
    }
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    return geo
  }, [maxLines])

  const linesMaterial = useMemo(() => new THREE.LineBasicMaterial({
    color: 0x88ccff,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  }), [])

  useFrame((state) => {
    const p = useJourneyStore.getState().scrollProgress
    particlesMaterial.uniforms.uTime.value = state.clock.elapsedTime

    if (p < PHASE_PROGRESS.cruise.start) {
      // PHASE 1: Launch - Fading launch smoke/steam
      particlesMaterial.uniforms.uPhase.value = 0
      particlesMaterial.uniforms.uColor.value.set('#888888')
      particlesMaterial.uniforms.uOpacity.value = THREE.MathUtils.lerp(1, 0, p / PHASE_PROGRESS.cruise.start)
      linesMaterial.opacity = 0
    } else if (p < PHASE_PROGRESS.descent.start) {
      // PHASE 2: Cruise - High speed velocity streaks
      particlesMaterial.uniforms.uOpacity.value = 0
      const cruiseT = (p - PHASE_PROGRESS.cruise.start) / (PHASE_PROGRESS.descent.start - PHASE_PROGRESS.cruise.start)
      linesMaterial.opacity = THREE.MathUtils.lerp(0, 0.5, Math.min(cruiseT * 10, 1))
      
      if (linesRef.current) {
        linesRef.current.position.z += 2.0
        if (linesRef.current.position.z > 30) linesRef.current.position.z -= 60
      }
    } else if (p < PHASE_PROGRESS.surface.start) {
      // PHASE 3: Descent - Martian dust/sandstorms
      linesMaterial.opacity = 0
      particlesMaterial.uniforms.uPhase.value = 1
      particlesMaterial.uniforms.uColor.value.set('#ff6622')
      const descentT = (p - PHASE_PROGRESS.descent.start) / (PHASE_PROGRESS.surface.start - PHASE_PROGRESS.descent.start)
      particlesMaterial.uniforms.uOpacity.value = THREE.MathUtils.lerp(0, 0.7, Math.min(descentT * 8, 1))
    } else {
      // PHASE 4: Surface - Near-zero atmospheric particles
      particlesMaterial.uniforms.uOpacity.value = 0.05
      particlesMaterial.uniforms.uColor.value.set('#ff9944')
      linesMaterial.opacity = 0
    }
  })

  return (
    <group>
      <points ref={pointsRef} geometry={particlesGeometry} material={particlesMaterial} />
      <lineSegments ref={linesRef} geometry={linesGeometry} material={linesMaterial} />
    </group>
  )
}
