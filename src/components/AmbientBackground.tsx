import { motion, AnimatePresence } from 'framer-motion'
import { useCoffeeStore } from '../store'
import { useMemo } from 'react'

export default function AmbientBackground() {
  const { coffees, activeCoffeeIndex } = useCoffeeStore()

  const activeColor = useMemo(() => {
    return coffees[activeCoffeeIndex]?.auraColor ?? '#c4a35a'
  }, [coffees, activeCoffeeIndex])

  return (
    <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
      {/* Base gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#07070c] via-[#0a0a14] to-[#060610]" />

      {/* Vignette */}
      <div
        className="absolute inset-0"
        style={{
          background: 'radial-gradient(ellipse at center, transparent 30%, rgba(0,0,0,0.5) 100%)',
        }}
      />

      {/* Dynamic aura glow — always visible, driven by active coffee */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeColor}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.2, ease: 'easeInOut' }}
          className="absolute inset-0"
        >
          {/* Primary large center glow */}
          <div
            className="absolute top-[15%] left-[25%] w-[55%] h-[55%] rounded-full blur-[200px] opacity-[0.14]"
            style={{ background: activeColor }}
          />
          {/* Secondary bottom-right accent */}
          <div
            className="absolute bottom-[5%] right-[15%] w-[35%] h-[35%] rounded-full blur-[160px] opacity-[0.08]"
            style={{ background: activeColor }}
          />
          {/* Top-left subtle wash */}
          <div
            className="absolute top-[-5%] left-[-5%] w-[40%] h-[40%] rounded-full blur-[180px] opacity-[0.06]"
            style={{ background: activeColor }}
          />
          {/* Top horizon line */}
          <div
            className="absolute top-0 left-0 w-full h-px opacity-[0.12]"
            style={{ background: `linear-gradient(90deg, transparent 10%, ${activeColor}, transparent 90%)` }}
          />
          {/* Bottom horizon line */}
          <div
            className="absolute bottom-0 left-0 w-full h-px opacity-[0.06]"
            style={{ background: `linear-gradient(90deg, transparent 20%, ${activeColor}, transparent 80%)` }}
          />
        </motion.div>
      </AnimatePresence>

      {/* Floating particles — fewer, more subtle */}
      {Array.from({ length: 12 }).map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-px h-px rounded-full bg-white"
          style={{
            top: `${15 + (i * 67) % 70}%`,
            left: `${10 + (i * 43) % 80}%`,
          }}
          animate={{
            y: [0, -20 - (i % 4) * 15, 0],
            opacity: [0.02, 0.08, 0.02],
          }}
          transition={{
            duration: 8 + (i % 5) * 3,
            repeat: Infinity,
            delay: (i % 7) * 1.2,
            ease: 'easeInOut',
          }}
        />
      ))}
    </div>
  )
}
