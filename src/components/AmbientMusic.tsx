import { useCallback, useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Volume2, VolumeX } from 'lucide-react'

// ─── Soft classical chord progression (frequencies in Hz) ───
// Cmaj7 → Am7 → Fmaj7 → G7 — warm, dreamy loop
const CHORDS = [
  [130.81, 164.81, 196.0, 246.94], // Cmaj7
  [110.0, 130.81, 164.81, 196.0],  // Am7
  [87.31, 110.0, 130.81, 164.81],  // Fmaj7
  [98.0, 123.47, 146.83, 174.61],  // G7
]

// Pentatonic melody notes (octave 4-5) for gentle arpeggios
const MELODY_NOTES = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25]

export default function AmbientMusic() {
  const [playing, setPlaying] = useState(false)
  const [ready, setReady] = useState(false)
  const ctxRef = useRef<AudioContext | null>(null)
  const gainRef = useRef<GainNode | null>(null)
  const intervalsRef = useRef<number[]>([])
  const timeoutsRef = useRef<number[]>([])

  const cleanup = useCallback(() => {
    intervalsRef.current.forEach(clearInterval)
    timeoutsRef.current.forEach(clearTimeout)
    intervalsRef.current = []
    timeoutsRef.current = []
  }, [])

  const startAudio = useCallback(() => {
    if (ctxRef.current) {
      ctxRef.current.resume()
      if (gainRef.current) {
        gainRef.current.gain.linearRampToValueAtTime(1, ctxRef.current.currentTime + 0.5)
      }
      return
    }

    const ctx = new AudioContext()
    ctxRef.current = ctx

    // Master gain
    const master = ctx.createGain()
    master.gain.value = 0
    gainRef.current = master

    // Soft reverb via delay + feedback
    const delay = ctx.createDelay()
    delay.delayTime.value = 0.4
    const feedback = ctx.createGain()
    feedback.gain.value = 0.3
    const reverbFilter = ctx.createBiquadFilter()
    reverbFilter.type = 'lowpass'
    reverbFilter.frequency.value = 1200

    delay.connect(feedback)
    feedback.connect(reverbFilter)
    reverbFilter.connect(delay)
    delay.connect(master)

    // Dry + wet mix
    const dry = ctx.createGain()
    dry.gain.value = 0.6
    const wet = ctx.createGain()
    wet.gain.value = 0.4

    dry.connect(master)
    wet.connect(delay)

    master.connect(ctx.destination)

    // ─── Pad layer: slow chord changes ───
    let chordIndex = 0
    const padOscs: OscillatorNode[] = []
    const padGains: GainNode[] = []

    const playChord = () => {
      const chord = CHORDS[chordIndex % CHORDS.length]
      chordIndex++

      chord.forEach((freq, i) => {
        // Fade out old oscillator if exists
        if (padOscs[i]) {
          const oldGain = padGains[i]
          const oldOsc = padOscs[i]
          oldGain.gain.linearRampToValueAtTime(0, ctx.currentTime + 2)
          setTimeout(() => { try { oldOsc.stop() } catch {} }, 2500)
        }

        const osc = ctx.createOscillator()
        osc.type = 'sine'
        osc.frequency.value = freq

        // Subtle detuning for warmth
        const osc2 = ctx.createOscillator()
        osc2.type = 'sine'
        osc2.frequency.value = freq * 1.002

        const g = ctx.createGain()
        g.gain.value = 0
        g.gain.linearRampToValueAtTime(0.06, ctx.currentTime + 3)

        const filter = ctx.createBiquadFilter()
        filter.type = 'lowpass'
        filter.frequency.value = 600 + i * 100

        osc.connect(filter)
        osc2.connect(filter)
        filter.connect(g)
        g.connect(dry)
        g.connect(wet)

        osc.start()
        osc2.start()

        padOscs[i] = osc
        padGains[i] = g
      })
    }

    playChord()
    intervalsRef.current.push(window.setInterval(playChord, 8000))

    // ─── Melody layer: gentle random pentatonic notes ───
    const playMelodyNote = () => {
      const freq = MELODY_NOTES[Math.floor(Math.random() * MELODY_NOTES.length)]
      const osc = ctx.createOscillator()
      osc.type = 'triangle'
      osc.frequency.value = freq

      const g = ctx.createGain()
      g.gain.value = 0
      // Soft attack
      g.gain.linearRampToValueAtTime(0.025, ctx.currentTime + 0.8)
      // Long decay
      g.gain.linearRampToValueAtTime(0, ctx.currentTime + 4)

      const filter = ctx.createBiquadFilter()
      filter.type = 'lowpass'
      filter.frequency.value = 800

      osc.connect(filter)
      filter.connect(g)
      g.connect(dry)
      g.connect(wet)

      osc.start()
      osc.stop(ctx.currentTime + 4.5)
    }

    // Stagger melody notes at random intervals (2-5s)
    const scheduleMelody = () => {
      const nextDelay = 2000 + Math.random() * 3000
      const t = window.setTimeout(() => {
        if (ctx.state === 'running') playMelodyNote()
        scheduleMelody()
      }, nextDelay)
      timeoutsRef.current.push(t)
    }
    // Start melody after first chord settles
    const melodyStart = window.setTimeout(scheduleMelody, 3000)
    timeoutsRef.current.push(melodyStart)

    // Fade in master
    master.gain.linearRampToValueAtTime(1, ctx.currentTime + 2)
  }, [cleanup])

  const stopAudio = useCallback(() => {
    const ctx = ctxRef.current
    const gain = gainRef.current
    if (ctx && gain) {
      gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 1)
      setTimeout(() => ctx.suspend(), 1200)
    }
  }, [])

  const toggle = useCallback(() => {
    if (playing) {
      stopAudio()
    } else {
      startAudio()
      setReady(true)
    }
    setPlaying(!playing)
  }, [playing, startAudio, stopAudio])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      cleanup()
      if (ctxRef.current) {
        ctxRef.current.close()
        ctxRef.current = null
      }
    }
  }, [cleanup])

  return (
    <motion.button
      onClick={toggle}
      className="fixed bottom-10 left-10 z-50 flex items-center gap-2 rounded-full px-3 py-2.5 border cursor-pointer backdrop-blur-md"
      style={{
        background: 'rgba(255,255,255,0.04)',
        borderColor: 'rgba(255,255,255,0.08)',
      }}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 0.5, y: 0 }}
      transition={{ delay: 1.5, duration: 0.6 }}
      whileHover={{ opacity: 1, background: 'rgba(255,255,255,0.08)' }}
      whileTap={{ scale: 0.95 }}
      aria-label={playing ? 'Mute ambient music' : 'Play ambient music'}
    >
      <AnimatePresence mode="wait">
        {playing ? (
          <motion.div
            key="on"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            transition={{ duration: 0.15 }}
          >
            <Volume2 size={16} className="opacity-70" />
          </motion.div>
        ) : (
          <motion.div
            key="off"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            transition={{ duration: 0.15 }}
          >
            <VolumeX size={16} className="opacity-70" />
          </motion.div>
        )}
      </AnimatePresence>
      <span className="text-[10px] tracking-widest uppercase opacity-40 font-medium pr-0.5">
        {ready ? (playing ? 'On' : 'Off') : 'Music'}
      </span>

      {/* Animated sound wave bars when playing */}
      {playing && (
        <div className="flex items-end gap-[2px] h-3 ml-0.5">
          {[0, 0.15, 0.3].map((d) => (
            <motion.div
              key={d}
              className="w-[2px] rounded-full bg-white/30"
              animate={{ height: ['4px', '12px', '4px'] }}
              transition={{
                duration: 1.2,
                repeat: Infinity,
                delay: d,
                ease: 'easeInOut',
              }}
            />
          ))}
        </div>
      )}
    </motion.button>
  )
}
