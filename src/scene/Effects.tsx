import { useRef, type JSX } from 'react'
import { Bloom, EffectComposer, FXAA, N8AO, ToneMapping, Vignette } from '@react-three/postprocessing'
import { ToneMappingMode, type BloomEffect, type VignetteEffect } from 'postprocessing'
import { mixNum, useThemed } from './theme'

/** Ambient occlusion (contact shadows), bloom on the LEDs, a light vignette. */
export function Effects({ ao }: { ao: boolean }) {
  const bloom = useRef<BloomEffect>(null)
  const vignette = useRef<VignetteEffect>(null)
  // daylight: less glow, so white walls don't bloom
  useThemed((m) => {
    // a dark vignette shows as an arc on a white ceiling: keep it subtle by day
    if (vignette.current) vignette.current.darkness = mixNum(0.55, 0.2, m)
    const b = bloom.current
    if (!b) return
    b.intensity = mixNum(0.95, 0.7, m)
    b.luminanceMaterial.threshold = mixNum(0.9, 1.0, m)
  })
  const passes = [
    ao ? <N8AO key="ao" halfRes aoRadius={0.4} intensity={2.4} distanceFalloff={0.7} quality="performance" color="black" /> : null,
    <Bloom key="bloom" ref={bloom} mipmapBlur luminanceThreshold={0.9} luminanceSmoothing={0.2} intensity={0.95} radius={0.7} />,
    <Vignette key="vignette" ref={vignette} offset={0.32} darkness={0.55} />,
    <ToneMapping key="tone" mode={ToneMappingMode.ACES_FILMIC} />,
    <FXAA key="fxaa" />,
  ].filter((p): p is JSX.Element => p !== null)
  return <EffectComposer multisampling={0}>{passes}</EffectComposer>
}
