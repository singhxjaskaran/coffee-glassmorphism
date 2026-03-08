import { useCallback, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useCoffeeStore } from '../store'
import { ChevronLeft, ChevronRight, Droplets, Flame, Mountain, Star } from 'lucide-react'
import CoffeeBean3D from './CoffeeBean3D'

const ROAST_LABELS: Record<string, string> = {
  light: 'Light Roast',
  medium: 'Medium Roast',
  'medium-dark': 'Med-Dark Roast',
  dark: 'Dark Roast',
}

/* ── Slide transition config ── */
const slideTrans = { duration: 0.22, ease: [0.23, 1, 0.32, 1] as const }

/* ── Per-element staggered entrance (no blur, just y+opacity) ── */
const glassItem = (delay: number) => ({
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.35, delay, ease: [0.23, 1, 0.32, 1] as const },
})


export default function BeanShowcase() {
  const { coffees, activeCoffeeIndex, direction, nextCoffee, prevCoffee, setActiveCoffeeIndex } =
    useCoffeeStore()

  const coffee = coffees[activeCoffeeIndex]

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') nextCoffee()
      if (e.key === 'ArrowLeft') prevCoffee()
    },
    [nextCoffee, prevCoffee],
  )

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleKeyDown])

  if (!coffee) return null

  return (
    <div className="relative h-screen w-screen overflow-hidden flex items-center justify-center">

      {/* 3D Coffee Bean + aura ring */}
      <div className="absolute inset-0 z-[1] flex items-center justify-center pointer-events-none">
        {/* Aura glow ring — no key, so color transitions smoothly instead of remounting */}
        <motion.div
          className="absolute rounded-full -translate-y-[10vh]"
          style={{
            width: 420,
            height: 420,
            filter: 'blur(70px)',
          }}
          animate={{
            backgroundColor: coffee.auraColor + '35',
            opacity: [0.25, 0.5, 0.25],
            scale: [1, 1.07, 1],
          }}
          transition={{
            backgroundColor: { duration: 0.6, ease: 'easeOut' },
            opacity: { duration: 4.5, repeat: Infinity, ease: 'easeInOut' },
            scale: { duration: 4.5, repeat: Infinity, ease: 'easeInOut' },
          }}
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 2, delay: 0.2, ease: 'easeOut' }}
          className="relative w-[340px] h-[340px] md:w-[400px] md:h-[400px] lg:w-[460px] lg:h-[460px] -translate-y-[10vh] pointer-events-auto"
        >
          <CoffeeBean3D auraColor={coffee.auraColor} />
        </motion.div>
      </div>

      {/* Text Content */}
      <div
        className="relative z-10 flex items-center justify-center h-full translate-y-[18vh]"
        style={{ textShadow: '0 2px 24px rgba(0,0,0,0.9), 0 0 60px rgba(0,0,0,0.6)' }}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={coffee.id}
            initial={{ x: direction > 0 ? 30 : -30, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: direction > 0 ? -25 : 25, opacity: 0 }}
            transition={slideTrans}
            className="flex flex-col items-center text-center px-6 max-w-3xl"
          >
            <div className="flex flex-col items-center">

              {/* Origin pill */}
              <motion.div {...glassItem(0.03)}>
                <span
                  className="glass-shimmer inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-[11px] font-medium uppercase tracking-[0.25em] mb-6 border cursor-default"
                  style={{
                    background: `${coffee.auraColor}08`,
                    borderColor: `${coffee.auraColor}20`,
                    color: `${coffee.auraColor}cc`,
                  }}
                >
                  {/* Pulsing aura dot */}
                  <motion.span
                    className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                    style={{ background: coffee.auraColor }}
                    animate={{ scale: [1, 1.6, 1], opacity: [1, 0.4, 1] }}
                    transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut', delay: 0.8 }}
                  />
                  {coffee.origin}
                </span>
              </motion.div>

              {/* Coffee name */}
              <motion.div {...glassItem(0.07)}>
                <h1
                  className="font-display text-[clamp(2.5rem,6vw,5rem)] font-semibold italic leading-[1.15] tracking-tight mb-4"
                  style={{
                    textShadow: `0 0 80px ${coffee.auraColor}20, 0 2px 20px rgba(0,0,0,0.5)`,
                  }}
                >
                  {coffee.name}
                </h1>
              </motion.div>

              {/* Roaster */}
              <motion.div {...glassItem(0.11)}>
                <p className="text-[14px] tracking-[0.2em] uppercase opacity-25 font-light mb-8">
                  {coffee.roaster}
                </p>
              </motion.div>

              {/* Tasting notes */}
              <motion.div {...glassItem(0.15)}>
                <div className="flex items-center gap-0 mb-7 flex-wrap justify-center leading-relaxed">
                  {coffee.tastingNotes.map((note, i) => (
                    <span key={note} className="flex items-center">
                      <span
                        className="text-[15px] md:text-[17px] font-light tracking-wide"
                        style={{ color: `${coffee.auraColor}bb` }}
                      >
                        {note}
                      </span>
                      {i < coffee.tastingNotes.length - 1 && (
                        <span
                          className="mx-4 text-[8px] opacity-30"
                          style={{ color: coffee.auraColor }}
                        >
                          ◆
                        </span>
                      )}
                    </span>
                  ))}
                </div>
              </motion.div>

              {/* Rating — stars fill in one by one */}
              <motion.div {...glassItem(0.19)}>
                <div className="flex items-center gap-3 mb-10">
                  <div className="flex gap-0.5">
                    {Array.from({ length: 5 }, (_, i) => (
                      <motion.div
                        key={i}
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{
                          delay: 0.22 + i * 0.04,
                          duration: 0.25,
                          type: 'spring',
                          stiffness: 400,
                          damping: 20,
                        }}
                      >
                        <Star
                          size={14}
                          className={
                            i < Math.round(coffee.rating)
                              ? 'fill-amber-400/80 text-amber-400/80'
                              : 'text-white/[0.08]'
                          }
                        />
                      </motion.div>
                    ))}
                  </div>
                  <motion.span
                    className="text-[13px] font-medium opacity-40"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 0.4 }}
                    transition={{ delay: 0.4, duration: 0.3 }}
                  >
                    {coffee.rating.toFixed(1)}
                  </motion.span>
                </div>
              </motion.div>

              {/* Detail pills — each floats in with stagger */}
              <motion.div
                className="flex flex-wrap justify-center gap-3 leading-relaxed"
                initial="hidden"
                animate="visible"
                variants={{ visible: { transition: { staggerChildren: 0.04, delayChildren: 0.24 } } }}
              >
                {[
                  { icon: <Droplets size={13} />, label: coffee.process },
                  { icon: <Flame size={13} />, label: ROAST_LABELS[coffee.roastLevel] },
                  { icon: <span className="text-[12px]">☕</span>, label: coffee.brewMethod },
                  { icon: <Mountain size={13} />, label: coffee.elevation },
                ].map(({ icon, label }) => (
                  <DetailPill key={label} icon={icon} label={label} color={coffee.auraColor} />
                ))}
              </motion.div>

            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Left Arrow */}
      <NavArrow side="left" onClick={prevCoffee} color={coffee.auraColor} />

      {/* Right Arrow */}
      <NavArrow side="right" onClick={nextCoffee} color={coffee.auraColor} />

      {/* Dot pagination */}
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex items-center gap-2 z-20">
        {coffees.map((c, i) => (
          <button
            key={c.id}
            onClick={() => setActiveCoffeeIndex(i)}
            className="group p-1"
          >
            <motion.div
              className="rounded-full"
              animate={{
                width: i === activeCoffeeIndex ? 24 : 6,
                height: 6,
                opacity: i === activeCoffeeIndex ? 1 : 0.2,
                backgroundColor: i === activeCoffeeIndex ? coffee.auraColor : 'rgba(255,255,255,0.5)',
              }}
              transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
            />
          </button>
        ))}
      </div>

      {/* Counter */}
      <div className="absolute bottom-10 right-10 text-[12px] tracking-[0.15em] opacity-20 font-light z-20">
        {String(activeCoffeeIndex + 1).padStart(2, '0')}
        <span className="mx-1 opacity-40">/</span>
        {String(coffees.length).padStart(2, '0')}
      </div>
    </div>
  )
}

function NavArrow({
  side,
  onClick,
  color,
}: {
  side: 'left' | 'right'
  onClick: () => void
  color: string
}) {
  return (
    /* Outer button: truly absolute — NO glass-shimmer here (that class sets position:relative which breaks absolute) */
    <motion.button
      onClick={onClick}
      className={`absolute top-[62%] -translate-y-1/2 ${
        side === 'left' ? 'left-5 md:left-8' : 'right-5 md:right-8'
      } z-20 cursor-pointer p-1`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 0.45 }}
      transition={{ delay: 0.6, duration: 0.5 }}
      whileHover={{ opacity: 1, scale: 1.05 }}
      whileTap={{ scale: 0.92 }}
    >
      {/* Inner glass pill — shimmer lives here */}
      <motion.div
        className="glass-shimmer flex items-center gap-1.5 rounded-full px-3 py-2.5 border"
        style={{
          background: 'rgba(255,255,255,0.04)',
          borderColor: 'rgba(255,255,255,0.08)',
        }}
        whileHover={{
          background: `${color}12`,
          borderColor: `${color}30`,
          boxShadow: `0 0 24px ${color}18, inset 0 1px 0 rgba(255,255,255,0.09)`,
          transition: { duration: 0.2 },
        }}
      >
        {side === 'left' ? (
          <>
            <ChevronLeft size={16} className="opacity-70" />
            <span className="text-[11px] tracking-widest uppercase opacity-40 font-medium pr-0.5">Prev</span>
          </>
        ) : (
          <>
            <span className="text-[11px] tracking-widest uppercase opacity-40 font-medium pl-0.5">Next</span>
            <ChevronRight size={16} className="opacity-70" />
          </>
        )}
      </motion.div>
    </motion.button>
  )
}

const pillVariants = {
  hidden: { opacity: 0, y: 8, scale: 0.95 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.3, ease: [0.23, 1, 0.32, 1] as const },
  },
}

function DetailPill({ icon, label, color }: { icon: React.ReactNode; label: string; color: string }) {
  return (
    <motion.div
      variants={pillVariants}
      whileHover={{
        scale: 1.06,
        borderColor: `${color}30`,
        background: `${color}0e`,
        boxShadow: `0 0 16px ${color}15, inset 0 1px 0 rgba(255,255,255,0.06)`,
        transition: { duration: 0.2 },
      }}
      className="glass-shimmer flex items-center gap-2 rounded-full px-4 py-2 text-[12px] font-medium tracking-wide border cursor-default"
      style={{
        background: `${color}06`,
        borderColor: `${color}12`,
        color: 'rgba(255,255,255,0.5)',
      }}
    >
      <span style={{ color: `${color}80` }}>{icon}</span>
      {label}
    </motion.div>
  )
}
