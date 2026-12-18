import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing'
import * as THREE from 'three'
import TypographyFlower from './TypographyFlower'
import ReflectiveFloor from './ReflectiveFloor'
import ParticleSystem from './ParticleSystem'
import CameraController from './CameraController'
import { createGrowthTimeline } from './growthTimeline'
import { STEM } from './petalCoordinates'

function Lighting({ beatRef }) {
  const pointRef = useRef()
  useFrame(() => {
    if (pointRef.current) {
      pointRef.current.intensity = 40 + (beatRef.current?.bass || 0) * 35
    }
  })
  return (
    <>
      <ambientLight intensity={1} color="#ffe6ee" />
      <pointLight ref={pointRef} position={[3, 8, 5]} intensity={40} distance={30} color="#ffb3c8" />
      <spotLight position={[-6, 10, -4]} angle={0.5} penumbra={1} intensity={60} color="#ffe2b8" />
    </>
  )
}

export default function Experience({ atlas, flower, playId, analyserRef, dataArrayRef }) {
  const [free, setFree] = useState(false)
  const beatRef = useRef({ bass: 0, energy: 0, prevBass: 0, pulse: 0 })

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uGrow: { value: 0 },
      uAssemble: { value: 0 },
      uBudScale: { value: 0.16 },
      uBloom: { value: 0 },
      uLeaf: { value: 0 },
      uLeafOpen: { value: 0 },
      uSway: { value: 0 },
      uDust: { value: 0 },
      uBeat: { value: 0 },
      uBass: { value: 0 },
      uB0: { value: STEM.P0 },
      uB1: { value: STEM.P1 },
      uB2: { value: STEM.P2 },
      uB3: { value: STEM.P3 },
      uHeadBase: { value: flower.headBase },
    }),
    [flower]
  )
  const cam = useMemo(() => ({}), [])

  useLayoutEffect(() => {
    setFree(false)
    const tl = createGrowthTimeline(uniforms, cam, { onComplete: () => setFree(true) })
    const q = new URLSearchParams(window.location.search)
    const seek = Number(q.get('seek'))
    if (seek && playId === 0) {
      tl.seek(seek)
      if (q.has('pause')) tl.pause()
    }
    return () => tl.kill()
  }, [uniforms, cam, playId])

  useFrame((_, dt) => {
    const delta = Math.min(dt, 0.05)
    uniforms.uTime.value += delta

    let bass = 0
    let energy = 0
    const analyser = analyserRef?.current
    const bins = dataArrayRef?.current
    if (analyser && bins) {
      analyser.getByteFrequencyData(bins)
      const bassEnd = Math.min(12, bins.length)
      for (let i = 0; i < bassEnd; i++) bass += bins[i]
      bass /= bassEnd * 255
      for (let i = 0; i < bins.length; i++) energy += bins[i]
      energy /= bins.length * 255
    }

    const b = beatRef.current
    const transient = Math.max(0, bass - b.prevBass - 0.04)
    b.prevBass = bass
    b.pulse = Math.max(b.pulse * Math.exp(-delta * 7.5), transient * 4.2)
    b.bass = THREE.MathUtils.lerp(b.bass, bass, 0.25)
    b.energy = THREE.MathUtils.lerp(b.energy, energy, 0.2)

    uniforms.uBass.value = b.bass
    uniforms.uBeat.value = THREE.MathUtils.clamp(b.pulse + b.energy * 0.35, 0, 1.5)
  })

  return (
    <>
      <color attach="background" args={['#070306']} />
      <fogExp2 attach="fog" args={['#070306', 0.03]} />
      <Lighting beatRef={beatRef} />
      <TypographyFlower atlas={atlas} flower={flower} uniforms={uniforms} />
      <ParticleSystem uniforms={uniforms} />
      <ReflectiveFloor />
      <CameraController cam={cam} uniforms={uniforms} free={free} />
      <EffectComposer multisampling={4}>
        <Bloom mipmapBlur luminanceThreshold={0.86} luminanceSmoothing={0.2} intensity={0.35} radius={0.6} />
        <Vignette eskil={false} offset={0.3} darkness={0.6} />
      </EffectComposer>
    </>
  )
}
