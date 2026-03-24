import React, { useMemo } from 'react'
import { EffectComposer, Bloom, ChromaticAberration, Noise } from '@react-three/postprocessing'
import * as THREE from 'three'
import { useJourneyStore } from '../../store/useJourneyStore'
import { PHASE_PROGRESS } from '../../data/journeyBeats'

/**
 * PostFX manages the cinematic visual filters for the journey.
 * It uses R3F Postprocessing to drive Bloom, CA, and Noise dynamically.
 */
export function PostFX() {
  const scrollProgress = useJourneyStore((state) => state.scrollProgress)

  // Defensive check for phase boundaries
  const descentStart = PHASE_PROGRESS?.descent?.start ?? 0.5;
  const surfaceStart = PHASE_PROGRESS?.surface?.start ?? 0.7;
  const cruiseStart = PHASE_PROGRESS?.cruise?.start ?? 0.2;

  const engineGlow = useMemo(() => {
    const p = scrollProgress ?? 0;
    if (p < 0.1) return p / 0.1;
    if (p < cruiseStart) return Math.max(0, (cruiseStart - p) / (cruiseStart - 0.1));
    if (p < descentStart) return 0.1;
    if (p < surfaceStart) {
      const t = (p - descentStart) / (surfaceStart - descentStart);
      return Math.sin(t * Math.PI);
    }
    return 0.1;
  }, [scrollProgress, cruiseStart, descentStart, surfaceStart]);

  const caStrength = useMemo(() => {
    const p = scrollProgress ?? 0;
    if (p >= descentStart && p < surfaceStart) {
      const t = (p - descentStart) / (surfaceStart - descentStart);
      return Math.sin(t * Math.PI) * 0.004;
    }
    return 0;
  }, [scrollProgress, descentStart, surfaceStart]);

  const bloomIntensity = THREE.MathUtils.lerp(0.4, 1.8, engineGlow);
  const bloomThreshold = THREE.MathUtils.lerp(0.6, 0.3, engineGlow);

  return (
    <EffectComposer multisampling={1} stencilBuffer={false}>
      <Bloom 
        luminanceThreshold={bloomThreshold}
        intensity={bloomIntensity}
        mipmapBlur
      />
      <ChromaticAberration offset={[caStrength, caStrength]} />
      <Noise opacity={0.04} />
    </EffectComposer>
  );
}
