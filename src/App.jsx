import { useEffect, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import languages from './languageData.json'
import { loadFonts } from './fonts'
import { buildAtlas } from './textAtlas'
import { buildFlower } from './petalCoordinates'
import Experience from './Experience'

export default function App() {
  const [data, setData] = useState(null)
  const [playId, setPlayId] = useState(0)
  const [muted, setMuted] = useState(false)
  const audioRef = useRef(null)
  const analyserRef = useRef(null)
  const ctxRef = useRef(null)
  const dataArrayRef = useRef(null)

  useEffect(() => {
    loadFonts().then((stacks) => {
      const atlas = buildAtlas(languages, stacks)
      const small = Math.min(window.innerWidth, window.innerHeight) < 700
      const flower = buildFlower(atlas.entries, { density: small ? 0.6 : 1 })
      setData({ atlas, flower })
    })

    const audio = new Audio('vidssave.com Humraah- malang sachet tandon by writtenby #lyrics#songs#humraah#fyp 720P.mp4')
    audio.loop = true
    audio.volume = 0.75
    audioRef.current = audio

    const startAudio = async () => {
      try {
        if (!ctxRef.current) {
          const AudioCtx = window.AudioContext || window.webkitAudioContext
          const ctx = new AudioCtx()
          const src = ctx.createMediaElementSource(audio)
          const analyser = ctx.createAnalyser()
          analyser.fftSize = 256
          analyser.smoothingTimeConstant = 0.82
          src.connect(analyser)
          analyser.connect(ctx.destination)
          ctxRef.current = ctx
          analyserRef.current = analyser
          dataArrayRef.current = new Uint8Array(analyser.frequencyBinCount)
        }
        if (ctxRef.current.state === 'suspended') {
          await ctxRef.current.resume()
        }
        if (audio.paused) {
          await audio.play()
        }
      } catch {
        // Wait for user interaction or /music.mp3
      }
    }

    const onKey = (e) => {
      startAudio()
      if (e.key === 'r' || e.key === 'R') setPlayId((n) => n + 1)
    }
    const onPointer = () => startAudio()

    window.addEventListener('keydown', onKey)
    window.addEventListener('pointerdown', onPointer, { passive: true })
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('pointerdown', onPointer)
      audio.pause()
    }
  }, [])

  const toggleMute = (e) => {
    e.stopPropagation()
    const next = !muted
    setMuted(next)
    if (audioRef.current) audioRef.current.muted = next
  }

  return (
    <>
      <button
        type="button"
        onClick={toggleMute}
        aria-label={muted ? 'Unmute music' : 'Mute music'}
        style={{
          position: 'fixed',
          right: 16,
          bottom: 16,
          zIndex: 10,
          background: 'rgba(16, 8, 14, 0.65)',
          color: '#ffd6e5',
          border: '1px solid rgba(255, 179, 200, 0.35)',
          borderRadius: 999,
          padding: '8px 14px',
          fontSize: 12,
          cursor: 'pointer',
        }}
      >
        {muted ? 'Unmute' : 'Mute'}
      </button>
      <Canvas
        dpr={[1, 2]}
        gl={{ antialias: false, powerPreference: 'high-performance' }}
        camera={{ fov: 38, near: 0.05, far: 250, position: [3, 2, 4] }}
      >
        {data && (
          <Experience
            key={playId}
            atlas={data.atlas}
            flower={data.flower}
            playId={playId}
            analyserRef={analyserRef}
            dataArrayRef={dataArrayRef}
          />
        )}
      </Canvas>
    </>
  )
}
