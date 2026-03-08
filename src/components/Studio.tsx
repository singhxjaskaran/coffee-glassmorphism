import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useCoffeeStore, Coffee } from '../store'
import {
  Plus, Sparkles, Check, MapPin, Mountain, Droplets, Flame, Coffee as CoffeeIcon, Star,
} from 'lucide-react'

const ORIGINS = [
  'Ethiopia', 'Colombia', 'Kenya', 'Guatemala', 'Panama', 'Brazil',
  'Costa Rica', 'Rwanda', 'Burundi', 'India', 'Indonesia', 'Yemen', 'Peru',
]

const PROCESSES = ['Washed', 'Natural', 'Honey', 'Anaerobic Natural', 'Double Anaerobic', 'Carbonic Maceration']
const BREW_METHODS = ['V60', 'Chemex', 'Aeropress', 'French Press', 'Kalita Wave', 'Espresso', 'Clever Dripper', 'Moka Pot']
const ROAST_LEVELS: Coffee['roastLevel'][] = ['light', 'medium', 'medium-dark', 'dark']

const ALL_NOTES = [
  'Jasmine', 'Bergamot', 'Peach', 'Champagne', 'Mango', 'Rose',
  'Caramel', 'Orange', 'Dark Chocolate', 'Blueberry', 'Wine', 'Cinnamon',
  'Strawberry', 'Vanilla', 'Honey', 'Lemon', 'Black Tea', 'Brown Sugar',
  'Cocoa', 'Almond', 'Dried Fig', 'Blackcurrant', 'Tomato', 'Grapefruit',
  'Cherry', 'Apple', 'Plum', 'Hazelnut', 'Maple', 'Toffee',
]

const AURA_PRESETS = [
  { name: 'Golden Hour', hex: '#c4a35a' },
  { name: 'Berry Crush', hex: '#e8637a' },
  { name: 'Autumn', hex: '#d4854a' },
  { name: 'Grape Mist', hex: '#7b5ea7' },
  { name: 'Emerald', hex: '#5a9e6f' },
  { name: 'Cherry', hex: '#c94c4c' },
  { name: 'Ocean', hex: '#4a8db7' },
  { name: 'Midnight', hex: '#5b6abf' },
]

const sectionEase = [0.23, 1, 0.32, 1] as const

export default function Studio() {
  const { addCoffee, setActiveView } = useCoffeeStore()
  const [submitted, setSubmitted] = useState(false)

  const [name, setName] = useState('')
  const [roaster, setRoaster] = useState('')
  const [origin, setOrigin] = useState('Ethiopia')
  const [process, setProcess] = useState('Washed')
  const [roastLevel, setRoastLevel] = useState<Coffee['roastLevel']>('light')
  const [rating, setRating] = useState(4)
  const [notes, setNotes] = useState<string[]>([])
  const [auraColor, setAuraColor] = useState('#c4a35a')
  const [customColor, setCustomColor] = useState('')
  const [brewMethod, setBrewMethod] = useState('V60')
  const [elevation, setElevation] = useState('')

  const activeColor = customColor || auraColor

  const toggleNote = (note: string) => {
    setNotes((prev) =>
      prev.includes(note) ? prev.filter((n) => n !== note) : [...prev, note].slice(0, 5)
    )
  }

  const handleSubmit = () => {
    if (!name.trim() || !roaster.trim()) return
    addCoffee({
      name: name.trim(),
      roaster: roaster.trim(),
      origin,
      process,
      roastLevel,
      rating,
      tastingNotes: notes,
      auraColor: activeColor,
      brewMethod,
      elevation: elevation || 'N/A',
    })
    setSubmitted(true)
    setTimeout(() => {
      setSubmitted(false)
      setActiveView('gallery')
    }, 1500)
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen px-6 md:px-12 lg:px-16 pt-32 pb-24 max-w-3xl mx-auto"
    >
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="mb-16 md:mb-20"
      >
        <div className="flex items-center gap-3 mb-4">
          <div
            className="w-8 h-8 rounded-xl flex items-center justify-center"
            style={{
              background: `${activeColor}15`,
              border: `1px solid ${activeColor}20`,
            }}
          >
            <Sparkles size={16} style={{ color: `${activeColor}90` }} />
          </div>
          <span
            className="text-[11px] uppercase tracking-[0.3em] font-medium"
            style={{ color: `${activeColor}60` }}
          >
            Studio
          </span>
        </div>
        <h1
          className="font-display text-[clamp(2.5rem,5vw,4rem)] font-semibold tracking-tight leading-[1.1]"
          style={{ textShadow: `0 0 80px ${activeColor}15` }}
        >
          Log a New
          <span className="italic font-normal opacity-40"> Bean</span>
        </h1>
        <p className="mt-3 text-[14px] tracking-wide opacity-20 max-w-md">
          Capture every detail of your latest find.
        </p>
      </motion.div>

      <AnimatePresence mode="wait">
        {submitted ? (
          <motion.div
            key="success"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="flex flex-col items-center justify-center py-40"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 200, damping: 15 }}
              className="w-24 h-24 rounded-full flex items-center justify-center mb-8"
              style={{
                background: `${activeColor}15`,
                border: `2px solid ${activeColor}30`,
                boxShadow: `0 0 60px ${activeColor}20`,
              }}
            >
              <Check size={36} style={{ color: activeColor }} />
            </motion.div>
            <h2 className="font-display text-3xl font-semibold italic mb-3">Bean Added</h2>
            <p className="text-[13px] opacity-30 tracking-wide">Returning to your vault...</p>
          </motion.div>
        ) : (
          <motion.div
            key="form"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
            className="space-y-10"
          >
            {/* ─── Section 1: The Bean ─── */}
            <Section
              title="The Bean"
              subtitle="Identity & origin"
              icon={<CoffeeIcon size={18} />}
              activeColor={activeColor}
              delay={0.1}
            >
              <div className="space-y-7">
                <InputField
                  icon={<CoffeeIcon size={14} />}
                  label="Coffee Name"
                  placeholder="e.g. Yirgacheffe Kochere"
                  value={name}
                  onChange={setName}
                  activeColor={activeColor}
                />
                <InputField
                  icon={<Sparkles size={14} />}
                  label="Roaster"
                  placeholder="e.g. Onyx Coffee Lab"
                  value={roaster}
                  onChange={setRoaster}
                  activeColor={activeColor}
                />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <SelectField icon={<MapPin size={14} />} label="Origin" value={origin} onChange={setOrigin} options={ORIGINS} activeColor={activeColor} />
                  <SelectField icon={<Droplets size={14} />} label="Process" value={process} onChange={setProcess} options={PROCESSES} activeColor={activeColor} />
                </div>
              </div>
            </Section>

            {/* ─── Section 2: The Brew ─── */}
            <Section
              title="The Brew"
              subtitle="Method & character"
              icon={<Flame size={18} />}
              activeColor={activeColor}
              delay={0.2}
            >
              <div className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <SelectField icon={<CoffeeIcon size={14} />} label="Brew Method" value={brewMethod} onChange={setBrewMethod} options={BREW_METHODS} activeColor={activeColor} />
                  <InputField icon={<Mountain size={14} />} label="Elevation" placeholder="e.g. 1,850m" value={elevation} onChange={setElevation} activeColor={activeColor} />
                </div>

                <div>
                  <label className="flex items-center gap-2 mb-5">
                    <Flame size={14} style={{ color: `${activeColor}60` }} />
                    <span className="text-[11px] uppercase tracking-[0.2em] opacity-30 font-medium">Roast Level</span>
                  </label>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {ROAST_LEVELS.map((level) => (
                      <motion.button
                        key={level}
                        onClick={() => setRoastLevel(level)}
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.97 }}
                        className="rounded-2xl px-5 py-4 text-[13px] font-medium transition-all duration-300 text-center"
                        style={{
                          background: roastLevel === level ? `${activeColor}15` : 'rgba(255,255,255,0.02)',
                          border: `1px solid ${roastLevel === level ? `${activeColor}30` : 'rgba(255,255,255,0.05)'}`,
                          color: roastLevel === level ? `${activeColor}dd` : 'rgba(255,255,255,0.35)',
                          boxShadow: roastLevel === level ? `0 0 20px ${activeColor}10` : 'none',
                        }}
                      >
                        {level.charAt(0).toUpperCase() + level.slice(1)}
                      </motion.button>
                    ))}
                  </div>
                </div>
              </div>
            </Section>

            {/* ─── Section 3: The Experience ─── */}
            <Section
              title="The Experience"
              subtitle="Flavor & impression"
              icon={<Star size={18} />}
              activeColor={activeColor}
              delay={0.3}
            >
              <div className="space-y-10">
                {/* Rating */}
                <div>
                  <label className="flex items-center gap-2 mb-6">
                    <Star size={14} style={{ color: `${activeColor}60` }} />
                    <span className="text-[11px] uppercase tracking-[0.2em] opacity-30 font-medium">Rating</span>
                  </label>
                  <div className="flex items-center gap-3">
                    {[1, 2, 3, 4, 5].map((val) => (
                      <motion.button
                        key={val}
                        onClick={() => setRating(val)}
                        whileHover={{ scale: 1.2 }}
                        whileTap={{ scale: 0.9 }}
                        className="transition-colors"
                      >
                        <Star
                          size={32}
                          className={val <= rating ? 'fill-amber-400 text-amber-400' : 'text-white/[0.08] hover:text-white/15'}
                        />
                      </motion.button>
                    ))}
                    <span className="text-[14px] font-display italic opacity-30 ml-2">{rating}.0</span>
                  </div>
                </div>

                {/* Tasting Notes */}
                <div>
                  <label className="flex items-center gap-2 mb-2">
                    <span className="text-[11px] uppercase tracking-[0.2em] opacity-30 font-medium">Tasting Notes</span>
                  </label>
                  <p className="text-[12px] opacity-20 mb-7">
                    Select up to 5 notes that define this coffee.
                  </p>

                  {/* Selected notes */}
                  <AnimatePresence>
                    {notes.length > 0 && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="flex flex-wrap gap-2 mb-6"
                      >
                        {notes.map((note) => (
                          <motion.span
                            key={note}
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.8 }}
                            className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-[13px] font-medium tracking-wide cursor-pointer"
                            style={{
                              background: `${activeColor}15`,
                              border: `1px solid ${activeColor}25`,
                              color: `${activeColor}cc`,
                            }}
                            onClick={() => toggleNote(note)}
                          >
                            <span className="w-1.5 h-1.5 rounded-full" style={{ background: activeColor }} />
                            {note}
                          </motion.span>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Note picker */}
                  <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2.5">
                    {ALL_NOTES.map((note) => {
                      const isSelected = notes.includes(note)
                      return (
                        <motion.button
                          key={note}
                          onClick={() => toggleNote(note)}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          className="rounded-xl px-3 py-2.5 text-[12px] font-medium transition-all duration-200 text-center"
                          style={{
                            background: isSelected ? `${activeColor}12` : 'rgba(255,255,255,0.02)',
                            border: `1px solid ${isSelected ? `${activeColor}25` : 'rgba(255,255,255,0.04)'}`,
                            color: isSelected ? `${activeColor}bb` : 'rgba(255,255,255,0.3)',
                          }}
                        >
                          {note}
                        </motion.button>
                      )
                    })}
                  </div>
                </div>
              </div>
            </Section>

            {/* ─── Section 4: The Aura ─── */}
            <Section
              title="The Aura"
              subtitle="Choose a color identity"
              icon={<Sparkles size={18} />}
              activeColor={activeColor}
              delay={0.4}
            >
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
                {AURA_PRESETS.map((preset) => {
                  const isActive = auraColor === preset.hex && !customColor
                  return (
                    <motion.button
                      key={preset.hex}
                      onClick={() => { setAuraColor(preset.hex); setCustomColor('') }}
                      whileHover={{ scale: 1.04, boxShadow: `0 0 24px ${preset.hex}20` }}
                      whileTap={{ scale: 0.96 }}
                      className="glass-shimmer relative rounded-2xl p-4 flex flex-col items-center gap-3 transition-all duration-300"
                      style={{
                        background: isActive ? `${preset.hex}12` : 'rgba(255,255,255,0.02)',
                        border: `1px solid ${isActive ? `${preset.hex}35` : 'rgba(255,255,255,0.04)'}`,
                        boxShadow: isActive ? `0 0 30px ${preset.hex}15` : 'none',
                      }}
                    >
                      <div
                        className="w-10 h-10 rounded-full transition-all duration-300"
                        style={{
                          background: preset.hex,
                          boxShadow: isActive ? `0 0 20px ${preset.hex}40` : 'none',
                        }}
                      />
                      <span
                        className="text-[11px] font-medium tracking-wide transition-colors"
                        style={{ color: isActive ? `${preset.hex}cc` : 'rgba(255,255,255,0.25)' }}
                      >
                        {preset.name}
                      </span>
                      {isActive && (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="absolute top-2 right-2"
                        >
                          <Check size={12} style={{ color: preset.hex }} />
                        </motion.div>
                      )}
                    </motion.button>
                  )
                })}
              </div>

              {/* Custom hex */}
              <div className="flex items-center gap-4">
                <span className="text-[12px] opacity-25 font-medium">Custom</span>
                <div className="flex items-center gap-3 flex-1 max-w-xs">
                  <input
                    type="text"
                    placeholder="#ff6b6b"
                    value={customColor}
                    onChange={(e) => setCustomColor(e.target.value)}
                    className="flex-1 rounded-xl px-4 py-3 text-[14px] bg-transparent outline-none placeholder:opacity-15 transition-all duration-300"
                    style={{
                      background: 'rgba(255,255,255,0.03)',
                      border: '1px solid rgba(255,255,255,0.06)',
                    }}
                  />
                  {customColor && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="w-10 h-10 rounded-xl flex-shrink-0"
                      style={{
                        background: customColor,
                        boxShadow: `0 0 20px ${customColor}30`,
                      }}
                    />
                  )}
                </div>
              </div>
            </Section>

            {/* ─── Submit ─── */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.5, ease: sectionEase }}
              className="pt-4"
            >
              <motion.button
                whileHover={{
                  scale: 1.02,
                  boxShadow: `0 0 40px ${activeColor}20, inset 0 1px 0 rgba(255,255,255,0.08)`,
                }}
                whileTap={{ scale: 0.98 }}
                onClick={handleSubmit}
                disabled={!name.trim() || !roaster.trim()}
                className="glass-shimmer w-full rounded-2xl py-5 flex items-center justify-center gap-3 font-medium text-[15px] tracking-wide transition-all duration-300 disabled:opacity-20 disabled:cursor-not-allowed"
                style={{
                  background: `linear-gradient(135deg, ${activeColor}25, ${activeColor}10)`,
                  border: `1px solid ${activeColor}35`,
                  color: `${activeColor}dd`,
                }}
              >
                <Plus size={18} />
                Add to Vault
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

/* ─── Glass Section Card ─── */

function Section({
  title,
  subtitle,
  icon,
  children,
  activeColor,
  delay = 0,
}: {
  title: string
  subtitle?: string
  icon: React.ReactNode
  children: React.ReactNode
  activeColor: string
  delay?: number
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24, filter: 'blur(8px)' }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      transition={{ duration: 0.6, delay, ease: sectionEase }}
      className="glass-shimmer rounded-3xl p-8 md:p-10"
      style={{
        background: 'rgba(255,255,255,0.02)',
        backdropFilter: 'blur(20px) saturate(1.5)',
        WebkitBackdropFilter: 'blur(20px) saturate(1.5)',
        border: '1px solid rgba(255,255,255,0.05)',
      }}
    >
      <div className="flex items-center gap-3 mb-10">
        <span style={{ color: `${activeColor}70` }}>{icon}</span>
        <div>
          <h2 className="font-display text-lg md:text-xl font-medium italic tracking-tight opacity-70">
            {title}
          </h2>
          {subtitle && (
            <p className="text-[11px] tracking-wide opacity-25 mt-0.5">{subtitle}</p>
          )}
        </div>
      </div>
      {children}
    </motion.div>
  )
}

/* ─── Input Field ─── */

function InputField({
  icon, label, placeholder, value, onChange, activeColor,
}: {
  icon: React.ReactNode; label: string; placeholder: string; value: string; onChange: (v: string) => void; activeColor: string
}) {
  return (
    <div>
      <label className="flex items-center gap-2 mb-3">
        <span style={{ color: `${activeColor}60` }}>{icon}</span>
        <span className="text-[11px] uppercase tracking-[0.2em] opacity-30 font-medium">{label}</span>
      </label>
      <input
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-2xl px-5 py-4 text-[15px] bg-transparent outline-none placeholder:opacity-15 transition-all duration-300"
        style={{
          background: 'rgba(255,255,255,0.03)',
          border: '1px solid rgba(255,255,255,0.06)',
        }}
        onFocus={(e) => {
          e.target.style.borderColor = `${activeColor}30`
          e.target.style.boxShadow = `0 0 0 1px ${activeColor}15, 0 0 30px ${activeColor}08`
        }}
        onBlur={(e) => {
          e.target.style.borderColor = 'rgba(255,255,255,0.06)'
          e.target.style.boxShadow = 'none'
        }}
      />
    </div>
  )
}

/* ─── Select Field ─── */

function SelectField({
  icon, label, value, onChange, options, activeColor,
}: {
  icon: React.ReactNode; label: string; value: string; onChange: (v: string) => void; options: string[]; activeColor: string
}) {
  return (
    <div>
      <label className="flex items-center gap-2 mb-3">
        <span style={{ color: `${activeColor}60` }}>{icon}</span>
        <span className="text-[11px] uppercase tracking-[0.2em] opacity-30 font-medium">{label}</span>
      </label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-2xl px-5 py-4 text-[15px] bg-transparent outline-none transition-all duration-300 appearance-none cursor-pointer"
        style={{
          background: 'rgba(255,255,255,0.03)',
          border: '1px solid rgba(255,255,255,0.06)',
        }}
        onFocus={(e) => {
          e.target.style.borderColor = `${activeColor}30`
          e.target.style.boxShadow = `0 0 0 1px ${activeColor}15, 0 0 30px ${activeColor}08`
        }}
        onBlur={(e) => {
          e.target.style.borderColor = 'rgba(255,255,255,0.06)'
          e.target.style.boxShadow = 'none'
        }}
      >
        {options.map((opt) => (
          <option key={opt} value={opt} className="bg-[#1a1a2e] text-white">
            {opt}
          </option>
        ))}
      </select>
    </div>
  )
}
